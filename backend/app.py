import os
import uuid
import tempfile
import pickle
import shutil

import numpy as np
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS

from evaluators import evaluate_classification, evaluate_regression, evaluate_clustering

app = Flask(__name__)
CORS(app)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

ALLOWED_MODEL_EXTENSIONS = {'.pkl', '.h5', '.keras', '.pt', '.pth', '.onnx'}


def _save_upload(file_storage, tmpdir, prefix=''):
    """Save an uploaded FileStorage object to a temp directory."""
    original_name = file_storage.filename or 'upload'
    ext = os.path.splitext(original_name)[1].lower()
    dest = os.path.join(tmpdir, f'{prefix}{uuid.uuid4().hex}{ext}')
    file_storage.save(dest)
    return dest, ext


def _load_model(path, ext):
    """Load a model from *path* and return (model_object, model_type)."""
    if ext == '.pkl':
        with open(path, 'rb') as f:
            model = pickle.load(f)
        return model, 'sklearn'

    elif ext in ('.h5', '.keras'):
        import tensorflow as tf
        model = tf.keras.models.load_model(path)
        return model, 'keras'

    elif ext in ('.pt', '.pth'):
        import torch
        model = torch.load(path, map_location='cpu')
        return model, 'pytorch'

    elif ext == '.onnx':
        import onnxruntime as ort
        session = ort.InferenceSession(path)
        return session, 'onnx'

    else:
        raise ValueError(f'Unsupported model extension: {ext}')


def _predict(model, model_type, X_array):
    """Run predictions and return a flat numpy array of predictions."""
    if model_type == 'sklearn':
        return model.predict(X_array)

    elif model_type == 'keras':
        raw = model.predict(X_array)
        if raw.ndim == 2 and raw.shape[1] > 1:
            # Multi-class: argmax
            return np.argmax(raw, axis=1)
        else:
            # Binary: threshold at 0.5
            return (raw.flatten() >= 0.5).astype(int)

    elif model_type == 'pytorch':
        import torch
        tensor = torch.FloatTensor(X_array)
        with torch.no_grad():
            out = model(tensor)
        if hasattr(out, 'numpy'):
            out = out.numpy()
        else:
            out = np.array(out)
        if out.ndim == 2 and out.shape[1] > 1:
            return np.argmax(out, axis=1)
        else:
            return (out.flatten() >= 0.5).astype(int)

    elif model_type == 'onnx':
        input_name = model.get_inputs()[0].name
        raw = model.run(None, {input_name: X_array.astype(np.float32)})[0]
        raw = np.array(raw)
        if raw.ndim == 2 and raw.shape[1] > 1:
            return np.argmax(raw, axis=1)
        return raw.flatten()

    else:
        raise ValueError(f'Unknown model type: {model_type}')


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route('/api/columns', methods=['POST'])
def get_columns():
    """
    Accept a CSV file and return its columns plus a preview of the first rows.

    Request (multipart/form-data):
        data_file: CSV file

    Response:
        { columns: [str, ...], preview: [{col: val, ...}, ...] }
    """
    tmpdir = None
    try:
        if 'data_file' not in request.files:
            return jsonify({'error': 'No data_file provided'}), 400

        tmpdir = tempfile.mkdtemp()
        csv_path, _ = _save_upload(request.files['data_file'], tmpdir, prefix='data_')

        df = pd.read_csv(csv_path)
        columns = df.columns.tolist()
        preview = df.head(5).fillna('').astype(str).to_dict(orient='records')

        return jsonify({'columns': columns, 'preview': preview})

    except Exception as exc:
        return jsonify({'error': str(exc)}), 500

    finally:
        if tmpdir and os.path.isdir(tmpdir):
            shutil.rmtree(tmpdir, ignore_errors=True)


@app.route('/api/evaluate', methods=['POST'])
def evaluate():
    """
    Evaluate an uploaded model on an uploaded CSV dataset.

    Request (multipart/form-data):
        model_file    : model file (.pkl/.h5/.keras/.pt/.pth/.onnx)
        data_file     : CSV file
        task_type     : 'classification' | 'regression' | 'clustering'
        target_column : column name (required for classification/regression)

    Response:
        Metrics dict (structure varies by task_type)
    """
    tmpdir = None
    try:
        # -- Validate presence of required fields --
        missing = [f for f in ('model_file', 'data_file') if f not in request.files]
        if missing:
            return jsonify({'error': f"Missing files: {', '.join(missing)}"}), 400

        task_type = request.form.get('task_type', '').lower()
        if task_type not in ('classification', 'regression', 'clustering'):
            return jsonify({'error': f"Invalid task_type: '{task_type}'"}), 400

        target_column = request.form.get('target_column', '').strip()
        if task_type in ('classification', 'regression') and not target_column:
            return jsonify({'error': 'target_column is required for classification and regression'}), 400

        # -- Save uploads --
        tmpdir = tempfile.mkdtemp()
        model_path, model_ext = _save_upload(request.files['model_file'], tmpdir, prefix='model_')
        csv_path, _ = _save_upload(request.files['data_file'], tmpdir, prefix='data_')

        if model_ext not in ALLOWED_MODEL_EXTENSIONS:
            return jsonify({'error': f"Unsupported model format: {model_ext}"}), 400

        # -- Load data --
        df = pd.read_csv(csv_path)

        if task_type == 'clustering':
            # Use all numeric columns as features
            X = df.select_dtypes(include=[np.number]).values
            if X.shape[1] == 0:
                return jsonify({'error': 'No numeric columns found in the dataset for clustering'}), 400

            model, model_type = _load_model(model_path, model_ext)
            labels = _predict(model, model_type, X)
            metrics = evaluate_clustering(X, labels)

        else:
            if target_column not in df.columns:
                return jsonify({'error': f"Column '{target_column}' not found in dataset"}), 400

            y_true = df[target_column].values
            X = df.drop(columns=[target_column]).select_dtypes(include=[np.number]).values

            if X.shape[1] == 0:
                return jsonify({'error': 'No numeric feature columns found after dropping target'}), 400

            model, model_type = _load_model(model_path, model_ext)
            y_pred = _predict(model, model_type, X)

            if task_type == 'classification':
                metrics = evaluate_classification(y_true, y_pred)
            else:
                metrics = evaluate_regression(y_true, y_pred)

        return jsonify(metrics)

    except Exception as exc:
        return jsonify({'error': str(exc)}), 500

    finally:
        if tmpdir and os.path.isdir(tmpdir):
            shutil.rmtree(tmpdir, ignore_errors=True)


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == '__main__':
    app.run(debug=True, port=5000)

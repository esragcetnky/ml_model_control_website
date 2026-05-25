import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


def evaluate_regression(y_true, y_pred):
    """
    Evaluate regression predictions.

    Parameters
    ----------
    y_true : array-like
        Ground truth values.
    y_pred : array-like
        Predicted values.

    Returns
    -------
    dict
        Dictionary containing mae, mse, rmse, r2,
        actual (list, max 200 samples), predicted (list, max 200 samples).
    """
    y_true = np.array(y_true, dtype=float)
    y_pred = np.array(y_pred, dtype=float)

    mae = float(mean_absolute_error(y_true, y_pred))
    mse = float(mean_squared_error(y_true, y_pred))
    rmse = float(np.sqrt(mse))
    r2 = float(r2_score(y_true, y_pred))

    # Limit scatter plot data to 200 samples
    n = min(200, len(y_true))
    indices = np.random.choice(len(y_true), size=n, replace=False) if len(y_true) > 200 else np.arange(len(y_true))

    actual = [float(v) for v in y_true[indices]]
    predicted = [float(v) for v in y_pred[indices]]

    return {
        'mae': mae,
        'mse': mse,
        'rmse': rmse,
        'r2': r2,
        'actual': actual,
        'predicted': predicted,
    }

import numpy as np
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    roc_auc_score,
)


def evaluate_classification(y_true, y_pred):
    """
    Evaluate classification predictions.

    Parameters
    ----------
    y_true : array-like
        Ground truth labels.
    y_pred : array-like
        Predicted labels.

    Returns
    -------
    dict
        Dictionary containing accuracy, precision_macro, recall_macro,
        f1_macro, precision_weighted, recall_weighted, f1_weighted,
        confusion_matrix (list of lists), classes (list of str),
        and optionally roc_auc (float, only for binary classification).
    """
    y_true = np.array(y_true)
    y_pred = np.array(y_pred)

    classes = np.unique(np.concatenate([y_true, y_pred]))
    classes_list = [str(c) for c in classes]

    accuracy = float(accuracy_score(y_true, y_pred))

    precision_macro = float(
        precision_score(y_true, y_pred, average='macro', zero_division=0)
    )
    recall_macro = float(
        recall_score(y_true, y_pred, average='macro', zero_division=0)
    )
    f1_macro = float(
        f1_score(y_true, y_pred, average='macro', zero_division=0)
    )

    precision_weighted = float(
        precision_score(y_true, y_pred, average='weighted', zero_division=0)
    )
    recall_weighted = float(
        recall_score(y_true, y_pred, average='weighted', zero_division=0)
    )
    f1_weighted = float(
        f1_score(y_true, y_pred, average='weighted', zero_division=0)
    )

    cm = confusion_matrix(y_true, y_pred, labels=classes)
    cm_list = cm.tolist()

    result = {
        'accuracy': accuracy,
        'precision_macro': precision_macro,
        'recall_macro': recall_macro,
        'f1_macro': f1_macro,
        'precision_weighted': precision_weighted,
        'recall_weighted': recall_weighted,
        'f1_weighted': f1_weighted,
        'confusion_matrix': cm_list,
        'classes': classes_list,
    }

    # ROC-AUC only for binary classification
    if len(classes) == 2:
        try:
            roc_auc = float(roc_auc_score(y_true, y_pred))
            result['roc_auc'] = roc_auc
        except Exception:
            pass

    return result

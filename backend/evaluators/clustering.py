import numpy as np
from sklearn.metrics import (
    silhouette_score,
    davies_bouldin_score,
    calinski_harabasz_score,
)


def evaluate_clustering(X, labels):
    """
    Evaluate clustering results.

    Parameters
    ----------
    X : array-like
        Feature matrix used for clustering.
    labels : array-like
        Cluster labels assigned to each sample.

    Returns
    -------
    dict
        Dictionary containing n_clusters, cluster_sizes (dict str->int),
        silhouette_score, davies_bouldin_score, and optionally
        calinski_harabasz_score (only if n_clusters > 1).
    """
    X = np.array(X, dtype=float)
    labels = np.array(labels)

    unique_labels = np.unique(labels)
    n_clusters = int(len(unique_labels))

    cluster_sizes = {}
    for label in unique_labels:
        cluster_sizes[str(label)] = int(np.sum(labels == label))

    result = {
        'n_clusters': n_clusters,
        'cluster_sizes': cluster_sizes,
    }

    if n_clusters > 1:
        try:
            sil = float(silhouette_score(X, labels))
            result['silhouette_score'] = sil
        except Exception:
            result['silhouette_score'] = None

        try:
            db = float(davies_bouldin_score(X, labels))
            result['davies_bouldin_score'] = db
        except Exception:
            result['davies_bouldin_score'] = None

        try:
            ch = float(calinski_harabasz_score(X, labels))
            result['calinski_harabasz_score'] = ch
        except Exception:
            result['calinski_harabasz_score'] = None
    else:
        result['silhouette_score'] = None
        result['davies_bouldin_score'] = None

    return result

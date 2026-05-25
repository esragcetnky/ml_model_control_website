import ClassificationResults from './ClassificationResults.jsx'
import RegressionResults from './RegressionResults.jsx'
import ClusteringResults from './ClusteringResults.jsx'

export default function Results({ results, taskType }) {
  if (taskType === 'classification') {
    return <ClassificationResults results={results} />
  }
  if (taskType === 'regression') {
    return <RegressionResults results={results} />
  }
  if (taskType === 'clustering') {
    return <ClusteringResults results={results} />
  }
  return <p>Unknown task type: {taskType}</p>
}

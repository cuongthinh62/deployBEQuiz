export const validateQuestionPayload = (question, index) => {
  const label = index !== undefined ? `Question ${index + 1}` : 'Question'

  if (!question?.text?.trim()) {
    return `${label}: text is required`
  }

  if (!Array.isArray(question.options) || question.options.length < 2) {
    return `${label}: at least 2 options are required`
  }

  const filledOptions = question.options.filter((opt) => opt?.trim())

  if (filledOptions.length < 2) {
    return `${label}: at least 2 non-empty options are required`
  }

  const correctIndex = question.correctAnswerIndex

  if (
    correctIndex === undefined ||
    correctIndex === null ||
    correctIndex < 0 ||
    correctIndex >= question.options.length
  ) {
    return `${label}: invalid correct answer`
  }

  return null
}

export const mapQuestionsWithAuthor = (questions, authorId) =>
  questions.map((question) => ({
    text: question.text.trim(),
    options: question.options.map((opt) => opt.trim()),
    keywords: question.keywords || [],
    correctAnswerIndex: question.correctAnswerIndex,
    author: authorId
  }))

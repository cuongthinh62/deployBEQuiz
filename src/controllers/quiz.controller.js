import Quiz from '../models/quiz.model.js'
import Question from '../models/question.model.js'
import { mapQuestionsWithAuthor, validateQuestionPayload } from '../utils/validateQuestion.js'

// GET /quizzes
export const getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find()
      .populate({
        path: 'questions',
        populate: {
          path: 'author',
          select: 'username admin'
        }
      })
      .populate('createdBy', 'username')

    return res.status(200).json({
      success: true,
      count: quizzes.length,
      data: quizzes
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// GET /quizzes/:quizId
export const getQuizById = async (req, res) => {
  try {
    const { quizId } = req.params

    const quiz = await Quiz.findById(quizId)
      .populate({
        path: 'questions',
        populate: {
          path: 'author',
          select: 'username admin'
        }
      })
      .populate('createdBy', 'username')

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      })
    }

    return res.status(200).json({
      success: true,
      data: quiz
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// POST /quizzes
export const createQuiz = async (req, res) => {
  try {
    const { title, description, questions } = req.body

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Quiz title is required'
      })
    }

    if (!questions || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one question is required'
      })
    }

    for (let i = 0; i < questions.length; i++) {
      const error = validateQuestionPayload(questions[i], i)
      if (error) {
        return res.status(400).json({ success: false, message: error })
      }
    }

    const questionsWithAuthor = mapQuestionsWithAuthor(questions, req.user._id)
    const createdQuestions = await Question.insertMany(questionsWithAuthor)
    const questionIds = createdQuestions.map((question) => question._id)

    const quiz = await Quiz.create({
      title: title.trim(),
      description: description?.trim() || '',
      questions: questionIds,
      createdBy: req.user._id
    })

    const populatedQuiz = await Quiz.findById(quiz._id)
      .populate('questions')
      .populate('createdBy', 'username')

    return res.status(201).json({
      success: true,
      message: 'Quiz created successfully',
      data: populatedQuiz
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// PUT /quizzes/:quizId
export const updateQuiz = async (req, res) => {
  try {
    const { quizId } = req.params
    const { title, description, questions } = req.body

    const existingQuiz = await Quiz.findById(quizId)

    if (!existingQuiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      })
    }

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Quiz title is required'
      })
    }

    if (!questions || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one question is required'
      })
    }

    for (let i = 0; i < questions.length; i++) {
      const error = validateQuestionPayload(questions[i], i)
      if (error) {
        return res.status(400).json({ success: false, message: error })
      }
    }

    await Question.deleteMany({ _id: { $in: existingQuiz.questions } })

    const questionsWithAuthor = mapQuestionsWithAuthor(questions, req.user._id)
    const createdQuestions = await Question.insertMany(questionsWithAuthor)
    const questionIds = createdQuestions.map((question) => question._id)

    const updatedQuiz = await Quiz.findByIdAndUpdate(
      quizId,
      {
        title: title.trim(),
        description: description?.trim() || '',
        questions: questionIds
      },
      { new: true }
    )
      .populate('questions')
      .populate('createdBy', 'username')

    return res.status(200).json({
      success: true,
      message: 'Quiz updated successfully',
      data: updatedQuiz
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// DELETE /quizzes/:quizId
export const deleteQuiz = async (req, res) => {
  try {
    const { quizId } = req.params

    const deletedQuiz = await Quiz.findByIdAndDelete(quizId)

    if (!deletedQuiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      })
    }

    if (deletedQuiz.questions?.length) {
      await Question.deleteMany({ _id: { $in: deletedQuiz.questions } })
    }

    return res.status(200).json({
      success: true,
      message: 'Quiz deleted successfully'
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// GET /quizzes/:quizId/populate
export const getCapitalQuestions = async (req, res) => {
  try {
    const { quizId } = req.params

    const quiz = await Quiz.findById(quizId).populate({
      path: 'questions',
      match: {
        text: {
          $regex: 'capital',
          $options: 'i'
        }
      }
    })

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      })
    }

    return res.status(200).json({
      success: true,
      data: quiz
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// POST /quizzes/:quizId/question
export const addOneQuestion = async (req, res) => {
  try {
    const { quizId } = req.params

    const quiz = await Quiz.findById(quizId)

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      })
    }

    const validationError = validateQuestionPayload(req.body)
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError })
    }

    const question = await Question.create({
      ...mapQuestionsWithAuthor([req.body], req.user._id)[0]
    })

    quiz.questions.push(question._id)

    await quiz.save()

    return res.status(201).json({
      success: true,
      message: 'Question added to quiz successfully',
      data: question
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// POST /quizzes/:quizId/questions
export const addManyQuestions = async (req, res) => {
  try {
    const { quizId } = req.params

    const quiz = await Quiz.findById(quizId)

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      })
    }

    if (!Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: 'Request body must be an array of questions'
      })
    }

    for (let i = 0; i < req.body.length; i++) {
      const error = validateQuestionPayload(req.body[i], i)
      if (error) {
        return res.status(400).json({ success: false, message: error })
      }
    }

    const questions = await Question.insertMany(mapQuestionsWithAuthor(req.body, req.user._id))

    const questionIds = questions.map((question) => question._id)

    quiz.questions.push(...questionIds)

    await quiz.save()

    return res.status(201).json({
      success: true,
      message: 'Questions added to quiz successfully',
      count: questions.length,
      data: questions
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// GET /quizzes/:quizId/play
// export const playQuiz = async (req, res) => {
//   try {
//     const { quizId } = req.params

//     const quiz = await Quiz.findById(quizId)
//       .populate({
//         path: 'questions',
//         select: '-correctAnswerIndex -__v'
//       })
//       .populate('createdBy', 'username')

//     if (!quiz) {
//       return res.status(404).json({
//         success: false,
//         message: 'Quiz not found'
//       })
//     }

//     return res.status(200).json({
//       success: true,
//       data: quiz
//     })
//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: error.message
//     })
//   }
// }

// POST /quizzes/:quizId/submit
export const submitQuiz = async (req, res) => {
  try {
    const { quizId } = req.params

    const { answers } = req.body

    // GET QUIZ
    const quiz = await Quiz.findById(quizId).populate('questions')

    if (!quiz) {
      return res.status(404).json({
        success: false,

        message: 'Quiz not found'
      })
    }

    // CALCULATE SCORE
    let score = 0

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Answers are required'
      })
    }

    quiz.questions.forEach((question) => {
      const userAnswer = answers.find(
        (answer) => String(answer.questionId) === String(question._id)
      )

      if (userAnswer && Number(userAnswer.answer) === question.correctAnswerIndex) {
        score++
      }
    })

    const total = quiz.questions.length

    if (total === 0) {
      return res.status(400).json({
        success: false,
        message: 'This quiz has no questions'
      })
    }

    const percentage = Math.round((score / total) * 100)

    return res.status(200).json({
      success: true,

      result: {
        score,

        total,

        percentage
      }
    })
  } catch (error) {
    return res.status(500).json({
      success: false,

      message: error.message
    })
  }
}
// POST /quizzes/:quizId/check-answer
export const checkAnswer = async (req, res) => {
  try {
    const { quizId } = req.params
    const { questionId, answer } = req.body

    if (!questionId || answer === undefined || answer === null) {
      return res.status(400).json({
        success: false,
        message: 'questionId and answer are required'
      })
    }

    const quiz = await Quiz.findById(quizId)

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      })
    }

    const belongsToQuiz = quiz.questions.some((id) => String(id) === String(questionId))

    if (!belongsToQuiz) {
      return res.status(400).json({
        success: false,
        message: 'Question does not belong to this quiz'
      })
    }

    const question = await Question.findById(questionId).select('correctAnswerIndex options')

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      })
    }

    const answerIndex = Number(answer)

    if (Number.isNaN(answerIndex) || answerIndex < 0 || answerIndex >= question.options.length) {
      return res.status(400).json({
        success: false,
        message: 'Invalid answer index'
      })
    }

    const correct = answerIndex === question.correctAnswerIndex

    return res.status(200).json({
      success: true,
      data: {
        correct,
        message: correct ? 'Chính xác! Bạn trả lời đúng.' : 'Chưa đúng. Hãy thử đáp án khác hoặc tiếp tục.'
      }
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

export const getQuizForPlay = async (req, res) => {
  try {
    const { quizId } = req.params

    const quiz = await Quiz.findById(quizId)
      .populate({
        path: 'questions',
        select: '-correctAnswerIndex'
      })
      .populate('createdBy', 'username')

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      })
    }

    if (!quiz.questions.length) {
      return res.status(400).json({
        success: false,
        message: 'This quiz has no questions yet'
      })
    }

    return res.status(200).json({
      success: true,
      data: quiz
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

import {
  addManyQuestions,
  addOneQuestion,
  createQuiz,
  deleteQuiz,
  checkAnswer,
  getCapitalQuestions,
  getQuizById,
  getQuizForPlay,
  getQuizzes,
  submitQuiz,
  updateQuiz
} from '../controllers/quiz.controller.js'
import { verifyAdmin, verifyUser } from '../middlewares/authenticate.js'
import express from 'express'

const quizRouter = express.Router()

// AUTHENTICATED LIST
quizRouter.get('/', verifyUser, getQuizzes)

// SPECIFIC ROUTES (before /:quizId)
quizRouter.get('/:quizId/populate', verifyUser, getCapitalQuestions)
quizRouter.get('/:quizId/play', verifyUser, getQuizForPlay)
quizRouter.post('/:quizId/check-answer', verifyUser, checkAnswer)
quizRouter.post('/:quizId/submit', verifyUser, submitQuiz)
quizRouter.post('/:quizId/question', verifyUser, verifyAdmin, addOneQuestion)
quizRouter.post('/:quizId/questions', verifyUser, verifyAdmin, addManyQuestions)

// ADMIN CRUD
quizRouter.post('/', verifyUser, verifyAdmin, createQuiz)
quizRouter.put('/:quizId', verifyUser, verifyAdmin, updateQuiz)
quizRouter.delete('/:quizId', verifyUser, verifyAdmin, deleteQuiz)

// GENERIC GET BY ID (after specific paths)
quizRouter.get('/:quizId', verifyUser, getQuizById)

export default quizRouter

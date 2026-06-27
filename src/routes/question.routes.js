import express from 'express'
import {
  createQuestion,
  deleteQuestion,
  getQuestionById,
  getQuestions,
  updateQuestion
} from '../controllers/question.controller.js'
import { verifyAdmin, verifyAuthor, verifyUser } from '../middlewares/authenticate.js'

const questionRouter = express.Router()

// public routes
questionRouter.get('/', getQuestions)

questionRouter.get('/:questionId', getQuestionById)

// chỉ admin được tạo câu hỏi độc lập
questionRouter.post('/', verifyUser, verifyAdmin, createQuestion)

// chỉ đúng là tác giả đã tạo ra câu hỏi đó mới được phép chỉnh sửa, xóa câu hỏi đó,
// dù có quyền admin cũng không được phép chỉnh sửa, xóa câu hỏi của người khác
questionRouter.put('/:questionId', verifyUser, verifyAuthor, updateQuestion)

questionRouter.delete('/:questionId', verifyUser, verifyAuthor, deleteQuestion)

export default questionRouter

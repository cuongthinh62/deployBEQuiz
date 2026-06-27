import express from 'express'
import { verifyAdmin, verifyUser } from '../middlewares/authenticate.js'
import { getUsers } from '../controllers/user.controller.js'

const userRouter = express.Router()

// ADMIN ONLY
// phải login vào có token hợp lệ và phải có quyền admin
// mới được phép truy cập vào route này để lấy ra danh sách user
userRouter.get('/', verifyUser, verifyAdmin, getUsers)

export default userRouter

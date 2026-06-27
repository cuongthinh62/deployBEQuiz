import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import authRouter from './routes/auth.routes.js'
import userRouter from './routes/user.routes.js'
import questionRouter from './routes/question.routes.js'
import quizRouter from './routes/quiz.routes.js'

const app = express()

app.use(
  cors({
    origin: 'https://quiz-deploy-vercel.vercel.app',
    credentials: true
  })
)

app.use(express.json())

app.use(morgan('dev'))

app.use('/auth', authRouter)

app.use('/users', userRouter)

app.use('/questions', questionRouter)

app.use('/quizzes', quizRouter)

export default app

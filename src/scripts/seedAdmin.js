import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import connectDB from '../configs/db.js'
import User from '../models/user.model.js'

dotenv.config()

const seed = async () => {
  await connectDB()

  const username = process.env.SEED_ADMIN_USER || 'admin'
  const password = process.env.SEED_ADMIN_PASS || 'admin123'

  const existing = await User.findOne({ username })

  if (existing) {
    console.log(`Admin user "${username}" already exists`)
    process.exit(0)
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  await User.create({
    username,
    password: hashedPassword,
    admin: true
  })

  console.log(`Admin user created: ${username} / ${password}`)
  process.exit(0)
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})

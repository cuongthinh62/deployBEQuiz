import jwt from 'jsonwebtoken'
import Question from '../models/question.model.js'

// VERIFY USER: middleware này sẽ được sử dụng để bảo vệ các route cần xác thực người dùng,
// nó sẽ kiểm tra token JWT được gửi trong header của request, nếu token hợp lệ thì giải mã và gán thông
// tin người dùng vào req.user để có thể sử dụng trong các route tiếp theo, nếu token không hợp lệ hoặc không tồn tại thì trả về lỗi 401 Unauthorized.
export const verifyUser = async (req, res, next) => {
  try {
    // lấy token từ header
    const authHeader = req.headers.authorization

    // kiểm tra token tồn tại và đúng định dạng
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized. No token provided'
      })
    }

    // lấy ra chính xác token
    const token = authHeader.split(' ')[1]

    // verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // gán thông tin người dùng đã giải mã vào req.user để sử dụng trong các route tiếp theo
    // lưu vào biến user trong req để có thể truy cập thông tin người dùng trong các route khác
    req.user = decoded

    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    })
  }
}

// VERIFY ADMIN: middleware này sẽ được sử dụng để bảo vệ các route chỉ dành cho admin,
// nó sẽ kiểm tra thông tin người dùng đã được gán vào req.user bởi middleware verifyUser, nếu người
// dùng có quyền admin thì cho phép tiếp tục thực hiện route, nếu không phải admin thì trả về lỗi 403 Forbidden.
export const verifyAdmin = (req, res, next) => {
  try {
    // kiểm tra quyền admin trong req.user đã được gán ở middleware verifyUser
    if (req.user && req.user.admin) {
      // nếu là admin, cho phép tiếp tục thực hiện route
      return next()
    }

    // trả về forbidden nếu không phải admin nghĩa là không có quyền thực hiện thao tác này
    return res.status(403).json({
      success: false,
      message: 'You are not authorized to perform this operation!'
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// VERIFY AUTHOR: middleware này sẽ được sử dụng để bảo vệ các route chỉ dành cho tác giả của câu hỏi,
// nó sẽ kiểm tra thông tin người dùng đã được gán vào req.user bởi middleware verifyUser, nếu người
// dùng là tác giả của câu hỏi thì cho phép tiếp tục thực hiện route, nếu không phải tác giả thì trả về lỗi 403 Forbidden.
// **cho dù người dùng có quyền admin thì cũng không được phép chỉnh sửa, xóa câu hỏi của người khác, chỉ có tác giả mới được phép chỉnh sửa, xóa câu hỏi đó
export const verifyAuthor = async (req, res, next) => {
  try {
    // lấy questionId từ params để tìm câu hỏi cần chỉnh sửa, xóa
    const { questionId } = req.params
    // tìm ra câu hỏi trong database để kiểm tra tác giả của câu hỏi đó
    const question = await Question.findById(questionId)

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      })
    }

    // compare author
    // so sánh xem author trong question có giống với user đã được gán vào req.user bởi
    // middleware verifyUser hay không, nếu giống thì cho phép tiếp tục thực hiện route, nếu không giống thì trả về lỗi 403 Forbidden
    if (req.user.admin || question.author.equals(req.user._id)) {
      return next()
    }

    return res.status(403).json({
      success: false,
      message: 'You are not authorized to modify this question'
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

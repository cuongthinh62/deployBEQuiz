import Question from "../models/question.model.js";

export const getQuestions = async (req, res) => {
  try {
    const questions = await Question.find().populate(
      "author",
      "username admin",
    );

    return res.status(200).json({
      success: true,
      count: questions.length,
      data: questions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getQuestionById = async (req, res) => {
  try {
    const { questionId } = req.params;

    const question = await Question.findById(questionId).populate(
      "author",
      "username admin",
    );

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: question,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// POST /questions: cần phải login mới được phép tạo câu hỏi, vì vậy ta sẽ gán author
// của câu hỏi bằng user đã được gán vào req.user bởi middleware verifyUser, nhờ vậy
// ta có thể kiểm soát được quyền chỉnh sửa, xóa câu hỏi đó

export const createQuestion = async (req, res) => {
  try {
    const { text, options, keywords, correctAnswerIndex } = req.body;

    // validation
    if (!text || !options || !Array.isArray(options)) {
      return res.status(400).json({
        success: false,
        message: "Question text and options are required",
      });
    }

    if (options.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least 2 options are required",
      });
    }

    if (correctAnswerIndex < 0 || correctAnswerIndex >= options.length) {
      return res.status(400).json({
        success: false,
        message: "Invalid correctAnswerIndex",
      });
    }

    const question = await Question.create({
      text,
      options,
      keywords,
      correctAnswerIndex,

      // AUTHOR: lấy ra user đã được gán vào req.user bởi middleware verifyUser
      // để gán vào author của câu hỏi, nhờ vậy ta có thể kiểm soát được quyền chỉnh sửa, xóa câu hỏi đó
      author: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Question created successfully",
      data: question,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// AUTHOR ONLY: chỉ có tác giả của câu hỏi mới được phép chỉnh sửa, xóa câu hỏi đó,
// vì vậy ta sẽ sử dụng middleware verifyAuthor để bảo vệ các route chỉnh sửa, xóa câu hỏi
export const updateQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const updatedQuestion = await Question.findByIdAndUpdate(
      questionId,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedQuestion) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Question updated successfully",
      data: updatedQuestion,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// AUTHOR ONLY: chỉ có tác giả của câu hỏi mới được phép chỉnh sửa, xóa câu hỏi đó,
export const deleteQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const deletedQuestion = await Question.findByIdAndDelete(questionId);

    if (!deletedQuestion) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Question deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

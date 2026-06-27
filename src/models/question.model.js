import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },

    options: {
      type: [String],
      required: true,
      validate: {
        validator: function (value) {
          return value.length >= 2;
        },
        message: "At least 2 options are required",
      },
    },

    keywords: {
      type: [String],
      default: [],
    },

    correctAnswerIndex: {
      type: Number,
      required: true,
    },

    // AUTHOR: ref để biết được câu hỏi do ai tạo ra, nhờ vậy ta có thể kiểm soát được quyền chỉnh sửa, xóa câu hỏi đó
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Question = mongoose.model("Question", questionSchema);

export default Question;

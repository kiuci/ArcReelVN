import { fireEvent, render, screen } from"@testing-library/react";
import { describe, expect, it, vi } from"vitest";
import type { PendingQuestion } from"@/types";
import { PendingQuestionWizard } from"./PendingQuestionWizard";

function makePendingQuestion(overrides: Partial<PendingQuestion> = {}): PendingQuestion {
  return {
    question_id:"q-1",
    questions: [
      {
        header:"Đầu ra",
        question:"Định dạng đầu ra là gì?",
        multiSelect: false,
        options: [
          { label:"Tóm tắt", description:"Ngắn gọn" },
          { label:"Chi tiết", description:"Mô tả đầy đủ" },
        ],
      },
      {
        header:"Chương",
        question:"Gồm những phần nào?",
        multiSelect: true,
        options: [
          { label:"Mở đầu", description:"Bối cảnh mở" },
          { label:"Kết luận", description:"Tổng kết" },
        ],
      },
    ],
    ...overrides,
  };
}

describe("PendingQuestionWizard", () => {
  it("renders only the current question and blocks next until answered", () => {
    render(
      <PendingQuestionWizard
        pendingQuestion={makePendingQuestion()}
        answeringQuestion={false}
        error={null}
        onSubmitAnswers={vi.fn()}
      />,
    );

    expect(screen.getByText("Câu hỏi 1/2")).toBeInTheDocument();
    expect(screen.getByText("Định dạng đầu ra là gì?")).toBeInTheDocument();
    expect(screen.queryByText("Gồm những phần nào?")).not.toBeInTheDocument();

    const nextButton = screen.getByRole("button", { name:"Câu tiếp" });
    expect(nextButton).toBeDisabled();

    fireEvent.click(screen.getByLabelText("Tóm tắt"));
    expect(nextButton).toBeEnabled();

    fireEvent.click(nextButton);
    expect(screen.getByText("Câu hỏi 2/2")).toBeInTheDocument();
    expect(screen.getByText("Gồm những phần nào?")).toBeInTheDocument();
    expect(screen.queryByText("Định dạng đầu ra là gì?")).not.toBeInTheDocument();
  });

  it("keeps answers when navigating backward", () => {
    render(
      <PendingQuestionWizard
        pendingQuestion={makePendingQuestion()}
        answeringQuestion={false}
        error={null}
        onSubmitAnswers={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByLabelText("Chi tiết"));
    fireEvent.click(screen.getByRole("button", { name:"Câu tiếp" }));
    fireEvent.click(screen.getByRole("button", { name:"Quay lại" }));

    expect(screen.getByText("Định dạng đầu ra là gì?")).toBeInTheDocument();
    expect(screen.getByLabelText("Chi tiết")).toBeChecked();
  });

  it("validates custom other answers and joins multi-select payloads", () => {
    const onSubmitAnswers = vi.fn();

    render(
      <PendingQuestionWizard
        pendingQuestion={makePendingQuestion({
          questions: [
            {
              header:"Chương",
              question:"Gồm những phần nào?",
              multiSelect: true,
              options: [
                { label:"Mở đầu", description:"Bối cảnh mở" },
                { label:"Kết luận", description:"Tổng kết" },
              ],
            },
          ],
        })}
        answeringQuestion={false}
        error={null}
        onSubmitAnswers={onSubmitAnswers}
      />,
    );

    fireEvent.click(screen.getByLabelText("Mở đầu"));
    fireEvent.click(screen.getByLabelText("Khác"));

    const submitButton = screen.getByRole("button", { name:"Hoàn tất & gửi" });
    expect(submitButton).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText("Nhập nội dung khác"), {
      target: { value:"Phụ lục" },
    });
    expect(submitButton).toBeEnabled();

    fireEvent.click(submitButton);

    expect(onSubmitAnswers).toHaveBeenCalledWith("q-1", {"Gồm những phần nào?":"Mở đầu, Phụ lục",
    });
  });

  it("resets local wizard state when question_id changes", () => {
    const { rerender } = render(
      <PendingQuestionWizard
        pendingQuestion={makePendingQuestion()}
        answeringQuestion={false}
        error={null}
        onSubmitAnswers={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByLabelText("Tóm tắt"));
    fireEvent.click(screen.getByRole("button", { name:"Câu tiếp" }));
    expect(screen.getByText("Gồm những phần nào?")).toBeInTheDocument();

    rerender(
      <PendingQuestionWizard
        pendingQuestion={makePendingQuestion({ question_id:"q-2" })}
        answeringQuestion={false}
        error={null}
        onSubmitAnswers={vi.fn()}
      />,
    );

    expect(screen.getByText("Định dạng đầu ra là gì?")).toBeInTheDocument();
    expect(screen.queryByText("Gồm những phần nào?")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Tóm tắt")).not.toBeChecked();
    expect(screen.getByRole("button", { name:"Câu tiếp" })).toBeDisabled();
  });

  it("keeps the action area visible by making question content scrollable", () => {
    render(
      <PendingQuestionWizard
        pendingQuestion={makePendingQuestion({
          questions: [
            {
              header:"Câu hỏi rất dài",
              question:"Đây là một câu hỏi rất dài.".repeat(120),
              multiSelect: false,
              options: [
                { label:"Tiếp tục", description:"Tiếp tục" },
              ],
            },
          ],
        })}
        answeringQuestion={false}
        error={null}
        onSubmitAnswers={vi.fn()}
      />,
    );

    expect(screen.getByTestId("pending-question-scroll-area")).toHaveClass("overflow-y-auto");
    expect(screen.getByRole("button", { name:"Hoàn tất & gửi" })).toBeInTheDocument();
  });
});

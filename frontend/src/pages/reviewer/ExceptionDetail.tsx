import { useParams } from "react-router-dom";

import {
  useReviewer,
} from "../../context/ReviewerContext";

import ReviewerDetailForm from
  "../../components/reviewer/ReviewerDetailForm";

import {
  BackBar,
  EmptyState,
} from "../../components/reviewer/ReviewerUI";

export default function ExceptionDetail() {
  const { id } = useParams();

  const { contracts } = useReviewer();

  const contract = contracts.find(
    (item) => item.id === id
  );

  if (!contract || !contract.exception) {
    return (
      <>
        <BackBar
          to="/reviewer/exceptions"
          label="Quay lại danh sách ngoại lệ"
        />

        <EmptyState
          message="Không tìm thấy hồ sơ ngoại lệ."
        />
      </>
    );
  }

  return (
    <ReviewerDetailForm
      key={`exception-${contract.id}`}
      contract={contract}
      exceptionMode
    />
  );
}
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

export default function ReviewDetail() {
  const { id } = useParams();

  const { contracts } = useReviewer();

  const contract = contracts.find(
    (item) => item.id === id
  );

  if (!contract) {
    return (
      <>
        <BackBar />
        <EmptyState />
      </>
    );
  }

  return (
    <ReviewerDetailForm
      key={contract.id}
      contract={contract}
      exceptionMode={false}
    />
  );
}
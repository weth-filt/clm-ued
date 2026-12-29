import {
  useParams,
  useSearchParams,
} from "react-router-dom";

import {
  useReviewer,
} from "../../context/ReviewerContext";

import {
  BackBar,
  PageHeading,
  EmptyState,
} from "../../components/reviewer/ReviewerUI";

export default function VersionComparison() {
  const { id } = useParams();

  const [params] = useSearchParams();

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

  const backPath =
    params.get("from") === "exception"
      ? `/reviewer/exceptions/${id}`
      : `/reviewer/detail/${id}`;

  const originalVersion =
    contract.versions[0];

  const currentVersion =
    contract.versions[
      contract.versions.length - 1
    ];

  return (
    <>
      <BackBar
        to={backPath}
        label="Quay lại chi tiết thẩm định"
      >
        <span className="rv-contract-code">
          {contract.id}
        </span>
      </BackBar>

      <PageHeading>
        Đối chiếu thay đổi giữa các phiên bản hợp đồng
      </PageHeading>

      <div className="rv-compare">
        <div className="rv-compare-head">
          <h3>
            Phiên bản gốc (
            {originalVersion?.name} –
            {" "}{originalVersion?.date})
          </h3>

          <h3>
            Phiên bản hiện tại (
            {currentVersion?.name} –
            {" "}{currentVersion?.date})
          </h3>
        </div>

        {contract.clauses.map((clause) => {
          const changed =
            clause.original !== clause.current;

          return (
            <div
              className="rv-compare-pair"
              key={clause.id}
            >
              <section
                className={`rv-compare-clause ${
                  changed ? "rv-diff-old" : ""
                }`}
              >
                <strong>
                  Điều {clause.id}. {clause.title}
                </strong>

                {changed && (
                  <span className="rv-diff-label">
                    Đã thay đổi
                  </span>
                )}

                {clause.fixed && (
                  <span className="rv-fixed-label">
                    Cố định
                  </span>
                )}

                <p>{clause.original}</p>
              </section>

              <section
                className={`rv-compare-clause ${
                  changed ? "rv-diff-new" : ""
                }`}
              >
                <strong>
                  Điều {clause.id}. {clause.title}
                </strong>

                {changed && (
                  <span className="rv-diff-label">
                    Đề nghị mới
                  </span>
                )}

                {clause.fixed && (
                  <span className="rv-fixed-label">
                    Cố định
                  </span>
                )}

                <p>{clause.current}</p>
              </section>
            </div>
          );
        })}

        <div className="rv-compare-legend">
          <span>
            <i className="rv-legend-old" />
            Nội dung cũ
          </span>

          <span>
            <i className="rv-legend-new" />
            Nội dung thay đổi
          </span>

          <span>
            <i className="rv-legend-fixed" />
            Không thay đổi
          </span>
        </div>
      </div>
    </>
  );
}
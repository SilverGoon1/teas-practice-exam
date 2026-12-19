import { useState } from "react";
import { LEVELS, type LevelId } from "../exam/levels";
import {
  LEVEL_POINTS,
  VOUCHERS,
  pointsNeeded,
  type Progress,
  type RedeemedVoucher,
  type VoucherId,
} from "../exam/progress";

export function VoucherCard({ voucher, onClose }: { voucher: RedeemedVoucher; onClose?: () => void }) {
  return (
    <article className="voucher-card" data-testid="voucher-card">
      <p className="voucher-kicker">Redeemable voucher</p>
      <h3>{voucher.item}</h3>
      <p className="voucher-for">For Sarah</p>
      <p className="voucher-date">{voucher.date}</p>
      <p className="voucher-code" data-testid="voucher-code">
        {voucher.code}
      </p>
      {onClose ? (
        <button type="button" className="btn" onClick={onClose}>
          Close card
        </button>
      ) : null}
    </article>
  );
}

export function VoucherShop({
  progress,
  onRedeem,
  onClose,
}: {
  progress: Progress;
  onRedeem: (id: VoucherId) => RedeemedVoucher | null;
  onClose: () => void;
}) {
  const [openCard, setOpenCard] = useState<RedeemedVoucher | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="sheet-scrim" role="presentation" onClick={onClose}>
      <div
        className="shop-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-title"
        data-testid="voucher-shop"
        onClick={(e) => e.stopPropagation()}
      >
        {openCard ? (
          <VoucherCard voucher={openCard} onClose={() => setOpenCard(null)} />
        ) : (
          <>
            <div className="shop-head">
              <div>
                <p className="settings-kicker">Point status</p>
                <h2 id="shop-title">Vouchers</h2>
              </div>
              <p className="shop-balance" data-testid="shop-balance">
                {progress.points} pts
              </p>
            </div>
            <ul className="points-ledger" data-testid="points-ledger">
              {LEVELS.map((lv) => (
                <li key={lv.id}>
                  <span>Level {lv.id}</span>
                  <strong>{progress.pointsAwarded[lv.id as LevelId] ? "+" + LEVEL_POINTS[lv.id] + " pts" : "—"}</strong>
                </li>
              ))}
            </ul>
            <p className="settings-kicker">Redeem</p>
            <div className="voucher-offers">
              {VOUCHERS.map((offer) => {
                const need = pointsNeeded(progress, offer.cost);
                return (
                  <div key={offer.id} className="voucher-offer" data-testid={"offer-" + offer.id}>
                    <div>
                      <strong>{offer.name}</strong>
                      <span>{offer.cost} pts</span>
                    </div>
                    {need > 0 ? (
                      <p className="need-pts" data-testid={"need-" + offer.id}>
                        Need {need} more pts
                      </p>
                    ) : (
                      <button
                        type="button"
                        className="btn tiny primary"
                        data-testid={"redeem-" + offer.id}
                        onClick={() => {
                          const card = onRedeem(offer.id);
                          if (card) {
                            setNotice(null);
                            setOpenCard(card);
                          } else setNotice(need > 0 ? "Need " + need + " more pts" : "Could not redeem this voucher. Try again.");
                        }}
                      >
                        Redeem
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {notice ? <p className="need-pts">{notice}</p> : null}
            {progress.vouchers.length > 0 ? (
              <>
                <p className="settings-kicker">Redeemed</p>
                <div className="redeemed-list" data-testid="redeemed-list">
                  {progress.vouchers.map((v) => (
                    <button key={v.id} type="button" className="redeemed-chip" data-testid={"redeemed-" + v.voucherId} onClick={() => setOpenCard(v)}>
                      {v.item}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
            <button type="button" className="btn" onClick={onClose}>
              Close
            </button>
          </>
        )}
      </div>
    </div>
  );
}

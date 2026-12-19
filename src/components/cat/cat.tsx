import { S } from "@/background/cat/strings";
import "./cat.css";

/**
 * The page's part of the cat (`DESIGN.md`, Effects, Virtual Pet): a native button over the cat, which
 * the scene's script shows once the cat has landed and places over its body, and its speech bubble,
 * a decoration. The cat itself is drawn in the background's canvas. Both sit right after the hero, not
 * inside it (a control in the hero would run its final state on focus), so Tab reaches the cat after
 * the hero's buttons, while the cat is in view; they are fixed, so where they sit in the markup
 * moves nothing.
 */
export function Cat() {
  return (
    <>
      <button type="button" hidden data-cat-hit data-cursor="Press" aria-label={S.cat.aria} className="cat-hit" />
      <div aria-hidden="true" data-cat-bubble className="cat-bubble">
        <div className="bubble-pop">
          <span className="bubble-box">
            <span data-cat-text />
            <svg data-cat-heart data-off="" viewBox="0 0 7 6" className="cat-heart">
              <use href="#i-heart" />
            </svg>
          </span>
          <i className="bubble-tail" />
        </div>
      </div>
    </>
  );
}

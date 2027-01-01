/**
 * The donate button: a plain link to the ImmutableStack donation page on PayPal, opened in a new
 * tab. No PayPal script is loaded.
 *
 * @module donate/Donate
 * @example
 * ```tsx
 * <Donate />
 * ```
 */
import { HeartFilled } from "@ant-design/icons";
import "./donate.css";

const DONATE_URL = "https://www.paypal.com/donate/?hosted_button_id=DX46FXSGLMD58";

export const Donate = () => (
  <a
    className="donate"
    href={DONATE_URL}
    target="_blank"
    rel="noreferrer"
    aria-label="Donate with PayPal (opens in a new tab)"
  >
    <HeartFilled aria-hidden="true" /> Donate
  </a>
);

import Button from '../../components/Button';

export default function DevVerification({ onSuccess }) {
  return (
    <div className="dev-captcha">
      <span className="dev-badge">Razvojni način</span>
      <p className="dev-note">
        Pravo preverjanje (Cloudflare Turnstile) je v tem načinu izklopljeno.
        V produkciji bo tukaj prikazan pravi preveritveni korak.
      </p>
      <Button variant="primary" block onClick={() => onSuccess('dev-token')}>
        Nadaljuj
      </Button>
    </div>
  );
}

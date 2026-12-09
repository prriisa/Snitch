import { googleAuthUrl } from "../../api/authApi"

const GoogleAuthButton = () => (
  <div>
    <div className="my-5 flex items-center gap-4">
      <span className="h-px flex-1 bg-neutral-700" />
      <span className="text-xs uppercase tracking-[0.2em] text-neutral-500">or</span>
      <span className="h-px flex-1 bg-neutral-700" />
    </div>
    <a
      href={googleAuthUrl}
      className="flex w-full items-center justify-center gap-3 rounded-md border border-[#dadce0] bg-white py-3 font-medium text-[#1f1f1f] transition hover:border-[#d2e3fc] hover:bg-[#f8faff]"
    >
      <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.99 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.82 6.06L5.84 9.9C6.71 7.31 9.14 5.38 12 5.38z" />
      </svg>
      Continue with Google
    </a>
  </div>
)

export default GoogleAuthButton

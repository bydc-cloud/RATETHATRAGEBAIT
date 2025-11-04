'use client'

import HCaptcha from '@hcaptcha/react-hcaptcha'

type Props = {
  onVerify: (token: string) => void
}

export default function HCaptchaWrapper({ onVerify }: Props) {
  const sitekey = process.env.NEXT_PUBLIC_HCAPTCHA_SITEKEY

  if (!sitekey) {
    return null
  }

  return (
    <div className="flex justify-center">
      <HCaptcha
        sitekey={sitekey}
        onVerify={onVerify}
        size="invisible"
      />
    </div>
  )
}

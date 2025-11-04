import QRCode from 'qrcode'

export async function generateQRSVG(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: 'svg',
    width: 512,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
  })
}

export async function generateQRPNG(url: string): Promise<Buffer> {
  return QRCode.toBuffer(url, {
    type: 'png',
    width: 512,
    margin: 2,
  })
}

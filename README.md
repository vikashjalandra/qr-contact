# ContactQR

A small Next.js app for sharing contact details as a QR code. Enter a name and phone number, optionally add an email address and company, then generate a QR code containing a vCard 3.0 contact.

The app uses the [`qrcode`](https://www.npmjs.com/package/qrcode) package in the browser. Contact details are not sent to a server.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You can download the generated QR as a 600 px PNG or download the same contact as a `.vcf` file.

## Check the project

```bash
npm run lint
npm run build
```

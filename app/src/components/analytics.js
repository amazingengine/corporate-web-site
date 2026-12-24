// 公開中のサイトで使っている Google Analytics（GA4）の計測を引き継ぐ。
// 手元や確認用の環境の表示が数字に混ざらないよう、本番でだけ動かす
const GA_ID = "G-NCLFPJG3MC"
const PRODUCTION_HOST = "amazingengine.co.jp"

const startAnalytics = () => {
  if (window.location.hostname !== PRODUCTION_HOST || window.dataLayer) return
  window.dataLayer = []
  // gtag.js は配列ではなく arguments をそのまま受け取る決まり
  const gtag = function() {
    window.dataLayer.push(arguments)
  }
  gtag("js", new Date())
  gtag("config", GA_ID)
  const script = document.createElement("script")
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.appendChild(script)
}

export default startAnalytics

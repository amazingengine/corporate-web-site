import React from "react"

import HandMark from "../components/hand-mark"
import Layout from "../components/layout"
import SEO from "../components/seo"

const NotFoundPage = () => (
  <Layout contactHref="/#contact">
    <SEO title="ページが見つかりません" />
    <section className="lost">
      <div className="lost__copy">
        <div>
          <h1>ページが見つかりません</h1>
          <p>
            お探しのページは、移動したか、無くなった可能性があります。トップページからお探しください。
          </p>
          <p className="buttons">
            <a className="button" href="/">
              トップページへ
            </a>
            <a className="button button--line" href="/#contact">
              相談する
            </a>
          </p>
        </div>
      </div>
      <div className="lost__mark">
        <HandMark />
      </div>
    </section>
  </Layout>
)

export default NotFoundPage

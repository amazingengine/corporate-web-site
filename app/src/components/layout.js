import PropTypes from "prop-types"
import React, { useEffect } from "react"
import Helmet from "react-helmet"

import headingFont from "../data/heading-font.json"
import startAnalytics from "./analytics"
import Footer from "./footer"
import Header from "./header"
import "../../static/fonts/heading-font.css"
import "./layout.css"

const Layout = ({ children, contactHref }) => {
  useEffect(startAnalytics, [])

  return (
    <>
      <Helmet>
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href={headingFont.core}
          crossOrigin="anonymous"
        />
      </Helmet>
      <a className="skip-link" href="#main">
        本文へスキップ
      </a>
      <Header contactHref={contactHref} />
      <main id="main">{children}</main>
      <Footer />
    </>
  )
}

Layout.propTypes = {
  children: PropTypes.node.isRequired,
  // 相談の欄が無いページでは、トップページの欄へ送る
  contactHref: PropTypes.string,
}

Layout.defaultProps = {
  contactHref: "#contact",
}

export default Layout

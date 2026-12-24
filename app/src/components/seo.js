import { graphql, useStaticQuery } from "gatsby"
import PropTypes from "prop-types"
import React from "react"
import Helmet from "react-helmet"

const SEO = ({ title, path, organization }) => {
  const { site } = useStaticQuery(graphql`
    query {
      site {
        siteMetadata {
          title
          tagline
          description
          siteUrl
        }
      }
    }
  `)
  const { title: name, tagline, description, siteUrl } = site.siteMetadata
  const fullTitle = title ? `${title} | ${name}` : `${name} | ${tagline}`
  const url = path && `${siteUrl}${path}`

  return (
    <Helmet>
      <html lang="ja" />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={name} />
      <meta property="og:locale" content="ja_JP" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={`${siteUrl}/og.png`} />
      <meta name="twitter:card" content="summary_large_image" />
      {url && <meta property="og:url" content={url} />}
      {url && <link rel="canonical" href={url} />}
      {!url && <meta name="robots" content="noindex" />}
      {organization && (
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name,
            url: `${siteUrl}/`,
            logo: `${siteUrl}/logo.png`,
          })}
        </script>
      )}
    </Helmet>
  )
}

SEO.propTypes = {
  title: PropTypes.string,
  // 省くと、検索に載せないページ（404 など）として扱う
  path: PropTypes.string,
  organization: PropTypes.bool,
}

export default SEO

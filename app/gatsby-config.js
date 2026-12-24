module.exports = {
  siteMetadata: {
    title: `Amazing engine株式会社`,
    tagline: `ゲーム制作・システム構築`,
    description: `ゲーム制作とシステム構築の会社、Amazing engine株式会社のサイトです。自社のゲームやサービスを作って運営しながら、受託開発もお受けしています。`,
    siteUrl: `https://amazingengine.co.jp`,
  },
  plugins: [
    `gatsby-plugin-react-helmet`,
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `images`,
        path: `${__dirname}/src/images`,
      },
    },
    `gatsby-transformer-sharp`,
    `gatsby-plugin-sharp`,
    {
      resolve: `gatsby-plugin-manifest`,
      options: {
        name: `Amazing engine株式会社`,
        short_name: `Amazing engine`,
        lang: `ja`,
        start_url: `/`,
        background_color: `#ffffff`,
        theme_color: `#f08218`,
        display: `minimal-ui`,
        icon: `src/images/icon.png`,
      },
    },
  ],
}

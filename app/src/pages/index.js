import React, { useEffect, useState } from "react"

import Contact from "../components/contact"
import EngineToy from "../components/engine-toy"
import Layout from "../components/layout"
import Ledger from "../components/ledger"
import Manner from "../components/manner"
import SEO from "../components/seo"
import Services from "../components/services"
import Videos from "../components/videos"
import Works from "../components/works"
import company from "../data/company.json"

const IndexPage = () => {
  const [topic, setTopic] = useState("other")

  // AI事業のページの「相談する」（/?topic=video#contact）から来た時は、内容を選んでおく
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("topic")
    if (asked) setTopic(asked)
  }, [])

  return (
    <Layout>
      <SEO path="/" organization />
      <section className="hero">
        <div className="hero__copy">
          <h1>
            {company.philosophy.map(sentence => (
              <span key={sentence[0][0]} className="hero__plane">
                {sentence.map(([word, tail]) => (
                  <span key={word}>
                    {word}
                    <span className="hero__tail">{tail}</span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <div className="hero__lead">
            <p>{company.lead}</p>
            <p className="buttons">
              <a className="button" href="#contact">
                相談する
              </a>
              <a className="button button--line" href="#works">
                実績を見る
              </a>
            </p>
          </div>
        </div>
        <EngineToy />
      </section>
      <Services onAsk={setTopic} />
      <Works />
      <Videos />
      <Manner />
      <Contact topic={topic} onTopic={setTopic} />
      <Ledger />
    </Layout>
  )
}

export default IndexPage

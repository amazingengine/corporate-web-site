import React from "react"

import manner from "../data/manner.json"
import SmartLink from "./smart-link"

const Manner = () => (
  <section className="band manner">
    <div className="wrap">
      <figure className="manner__quote">
        <blockquote>
          {manner.quote.map((line, index) => (
            <span key={index}>
              {line.map(part =>
                part.mark ? <mark key={part.mark}>{part.mark}</mark> : part
              )}
            </span>
          ))}
        </blockquote>
        <figcaption>
          <SmartLink href={manner.quoteSource.url}>
            {manner.quoteSource.label}
          </SmartLink>
        </figcaption>
      </figure>
      <h2>作る時に、大切にしている事</h2>
      <ul className="manner__items">
        {manner.items.map(item => (
          <li key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>
        ))}
      </ul>
      <p className="manner__words">
        <span>小川善隆の言葉</span>
        {manner.words.map(word => (
          <SmartLink key={word.url} href={word.url}>
            {word.title}
          </SmartLink>
        ))}
        <SmartLink href="/ai/words/">すべて見る</SmartLink>
      </p>
    </div>
  </section>
)

export default Manner

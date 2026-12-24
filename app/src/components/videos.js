import React from "react"

import videos from "../data/videos.json"
import Phrases from "./phrases"
import SampleVideo from "./sample-video"
import SmartLink from "./smart-link"

const Videos = () => (
  <section id="ai" className="band videos">
    <div className="wrap videos__in">
      <div className="videos__text">
        <h2>
          <Phrases text={videos.title} />
        </h2>
        <p>{videos.lead}</p>
        <div className="offer">
          <p className="offer__price">
            {videos.offer.label}
            <strong>
              <b>{videos.offer.price}</b>
              {videos.offer.unit}
            </strong>
          </p>
          <p>{videos.offer.note}</p>
        </div>
        <p className="buttons">
          <a className="button button--orange" href="/ai/video/">
            動画のお試しを見る
          </a>
          <a className="button button--line-white" href="/ai/">
            AI事業について
          </a>
        </p>
      </div>
      <SampleVideo caption={videos.sampleCaption} />
    </div>

    <div className="wrap proof">
      <h3>{videos.proofTitle}</h3>
      <dl className="facts">
        {videos.facts.map(fact => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>
              <b>{fact.value}</b>
              {fact.unit}
            </dd>
          </div>
        ))}
      </dl>
    </div>

    <ul className="reel">
      {videos.shorts.map(short => (
        <li key={short.id}>
          <SmartLink href={`https://www.youtube.com/shorts/${short.id}`}>
            <img
              src={`/media/shorts/${short.image}.webp`}
              alt=""
              width="405"
              height="720"
              loading="lazy"
            />
            <span>{short.title}</span>
          </SmartLink>
        </li>
      ))}
    </ul>
    <p className="wrap reel__source">
      自社のチャンネル
      <SmartLink href={videos.channel.url}>{videos.channel.title}</SmartLink>
      で、実際に出している動画です
    </p>
  </section>
)

export default Videos

import PropTypes from "prop-types"
import React from "react"

import company from "../data/company.json"
import works from "../data/works.json"
import Phrases from "./phrases"
import SmartLink from "./smart-link"

const Meta = ({ work }) => (
  <p className="work__meta">
    {work.kind}
    {work.year && <span>{work.year}</span>}
  </p>
)

const Text = ({ work }) => (
  <div className="work__text">
    <h3>
      <Phrases text={work.title} />
    </h3>
    <Meta work={work} />
    <p>{work.body}</p>
    <p className="work__links">
      {work.links.map(link => (
        <SmartLink key={link.url} href={link.url}>
          {link.label}
        </SmartLink>
      ))}
    </p>
  </div>
)

const Images = ({ images }) =>
  images.map(image => (
    <img key={image.src} src={image.src} alt={image.alt} loading="lazy" />
  ))

// 作品の見せ方は works.json の look で選ぶ
const Look = ({ work }) => {
  if (work.look === "chat") {
    return (
      <div className="work__look work__look--chat">
        {work.talk.map(line => (
          <p key={line.text} className={`talk talk--${line.who}`}>
            {line.text}
          </p>
        ))}
      </div>
    )
  }
  if (work.look === "award") {
    return (
      <div className="work__look work__look--award">
        <p>
          <span>{work.award.event}</span>
          <strong>『{work.award.prize}』</strong>
          <span>受賞</span>
        </p>
      </div>
    )
  }
  return (
    <div className={`work__look work__look--${work.look}`}>
      <Images images={work.images} />
    </div>
  )
}

const Works = () => (
  <section id="works" className="band works">
    <div className="wrap">
      <div className="works__head">
        <h2>実績</h2>
        <p>{works.lead}</p>
      </div>

      <article id={`work-${works.feature.id}`} className="feature">
        <div className="feature__shots">
          <Images images={works.feature.images} />
        </div>
        <Text work={works.feature} />
      </article>

      <div className="works__grid">
        {works.items.map(work => (
          <article
            key={work.id}
            id={`work-${work.id}`}
            className={`work work--${work.look}`}
          >
            <Look work={work} />
            <Text work={work} />
          </article>
        ))}
      </div>

      <ul id="work-more" className="works__more">
        {works.more.map(work => (
          <li key={work.title}>
            <h3>
              {work.url ? (
                <SmartLink href={work.url}>
                  <Phrases text={work.title} />
                </SmartLink>
              ) : (
                <Phrases text={work.title} />
              )}
            </h3>
            <Meta work={work} />
            <p>{work.body}</p>
          </li>
        ))}
      </ul>

      <div className="partners">
        <h3>
          取引先 <small>順不同</small>
        </h3>
        <ul>
          {company.partners.map(partner => (
            <li key={partner}>{`${partner}\u00a0様`}</li>
          ))}
        </ul>
      </div>
    </div>
  </section>
)

const workShape = PropTypes.shape({
  title: Phrases.propTypes.text,
  kind: PropTypes.string.isRequired,
  year: PropTypes.string,
  body: PropTypes.string.isRequired,
})

Meta.propTypes = { work: workShape.isRequired }
Text.propTypes = { work: workShape.isRequired }
Look.propTypes = { work: workShape.isRequired }

export default Works

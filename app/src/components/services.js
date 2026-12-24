import PropTypes from "prop-types"
import React from "react"

import services from "../data/services.json"
import SmartLink from "./smart-link"

const Services = ({ onAsk }) => (
  <section id="services" className="band services">
    <div className="wrap">
      <div className="services__head">
        <h2>頼めること</h2>
        <p>{services.lead}</p>
      </div>
      <ul className="asks">
        {services.items.map(service => (
          <li key={service.topic} className="ask">
            <h3>{service.title}</h3>
            <div>
              <p>{service.body}</p>
              {service.proof.length > 0 && (
                <p className="ask__proof">
                  <span>{service.proofLabel}</span>
                  {service.proof.map(item => (
                    <SmartLink key={item.url} href={item.url}>
                      {item.label}
                    </SmartLink>
                  ))}
                </p>
              )}
            </div>
            <a
              className="button button--yellow"
              href="#contact"
              aria-label={`${service.title.replace(/\n/g, "")}：相談する`}
              onClick={() => onAsk(service.topic)}
            >
              相談する
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
)

Services.propTypes = {
  onAsk: PropTypes.func.isRequired,
}

export default Services

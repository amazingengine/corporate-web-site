import PropTypes from "prop-types"
import React from "react"

// サイト内（/ や #）は同じタブ、外のサイトは別のタブで開く
const SmartLink = ({ href, children, className, ...rest }) => {
  const external = /^https?:/.test(href)
  return (
    <a
      href={href}
      className={className}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      {...rest}
    >
      {children}
    </a>
  )
}

SmartLink.propTypes = {
  href: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
}

export default SmartLink

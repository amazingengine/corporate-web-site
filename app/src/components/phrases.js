import PropTypes from "prop-types"
import React from "react"

// 見出しを言葉のまとまりごとに区切り、「作／り」のような折り返しを防ぐ。
// 末尾に空白のあるまとまりは、次との間を空ける
const Phrases = ({ text }) =>
  [].concat(text).map(part => (
    <React.Fragment key={part}>
      <span className="phrase">{part.trim()}</span>
      {part.endsWith(" ") && " "}
    </React.Fragment>
  ))

Phrases.propTypes = {
  text: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.arrayOf(PropTypes.string),
  ]).isRequired,
}

export default Phrases

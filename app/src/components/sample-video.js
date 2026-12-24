import PropTypes from "prop-types"
import React, { useRef, useState } from "react"

const SRC = "/media/sample.mp4"

// 表紙を見せておき、押された時に初めて動画を読み込む
const SampleVideo = ({ caption }) => {
  const video = useRef(null)
  const [started, setStarted] = useState(false)

  const start = event => {
    event.preventDefault()
    setStarted(true)
    // 自動再生を止めている端末では断られるが、操作ボタンは出ているので問題ない
    const playing = video.current.play()
    if (playing) playing.catch(() => {})
    video.current.focus()
  }

  return (
    <figure className="sample">
      <div className="sample__frame">
        <video
          ref={video}
          src={SRC}
          poster="/media/video-poster.webp"
          controls={started}
          playsInline
          preload="none"
          aria-label="案内動画"
          tabIndex={started ? 0 : -1}
        />
        {!started && (
          <a className="sample__play" href={SRC} onClick={start}>
            再生する
          </a>
        )}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

SampleVideo.propTypes = {
  caption: PropTypes.string.isRequired,
}

export default SampleVideo

import PropTypes from "prop-types"
import React, { useEffect, useState } from "react"

import scenes from "../data/hero.json"
import HandMark from "./hand-mark"
import Phrases from "./phrases"
import SmartLink from "./smart-link"

// 高精細な画面には、大きい方の絵（有れば）を出す
const SIZES = "(max-width: 960px) 100vw, 55vw"
const srcSet = ({ image, imageLarge }) =>
  imageLarge && `${image} 1280w, ${imageLarge} 1920w`

const SceneImage = ({ scene, ...rest }) => (
  <img
    src={scene.image}
    srcSet={srcSet(scene)}
    sizes={SIZES}
    width="1280"
    height="720"
    {...rest}
  />
)

SceneImage.propTypes = {
  scene: PropTypes.shape({
    image: PropTypes.string.isRequired,
    imageLarge: PropTypes.string,
  }).isRequired,
}

// 手のマークを押すと歯車が回り、次の作品が出てくる仕掛け
const EngineToy = () => {
  const [pressed, setPressed] = useState(0)
  const [turns, setTurns] = useState(0)
  const scene = scenes[pressed % scenes.length]
  const next = scenes[(pressed + 1) % scenes.length]
  const previous = pressed > 0 ? scenes[(pressed - 1) % scenes.length] : null

  // 開いた直後に1回だけ回して、動くものだと伝える
  useEffect(() => {
    const timer = setTimeout(() => setTurns(count => count + 1), 700)
    return () => clearTimeout(timer)
  }, [])

  // 押した瞬間に絵が出るように、次の1枚を先に読んでおく
  useEffect(() => {
    const image = new window.Image()
    image.sizes = SIZES
    image.srcset = srcSet(next) || ""
    image.src = next.image
  }, [next])

  const press = () => {
    setPressed(count => count + 1)
    setTurns(count => count + 1)
  }

  return (
    <div className="toy">
      <div className="toy__screen">
        {previous && <SceneImage scene={previous} alt="" />}
        <SceneImage
          key={pressed}
          scene={scene}
          className={pressed > 0 ? "toy__pop" : undefined}
          alt={scene.alt}
        />
      </div>
      <button type="button" className="toy__hand" onClick={press}>
        <HandMark turns={turns} />
        <span>手を押すと、次の作品が出てきます</span>
      </button>
      <p
        className={`toy__caption toy__caption--${scene.color}`}
        aria-live="polite"
      >
        <SmartLink href={scene.url}>
          <Phrases text={scene.title} />
        </SmartLink>
        <span>{scene.kind}</span>
      </p>
    </div>
  )
}

export default EngineToy

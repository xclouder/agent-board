import {
  AGENT_BOARD_MARK_PATH,
  AGENT_BOARD_MARK_STROKE_WIDTH,
  AGENT_BOARD_MARK_VIEW_BOX
} from '../../../../src/shared/app-lifecycle/identity/agent-board-mark'
import Svg, { Path } from 'react-native-svg'
import { useMobileColors } from '../../theme/use-mobile-color-scheme'

type Props = {
  size?: number
  color?: string
}

export function OrcaLogo({ size = 24, color: colorProp }: Props) {
  const colors = useMobileColors()
  const color = colorProp ?? colors.textPrimary
  return (
    <Svg width={size} height={size} viewBox={AGENT_BOARD_MARK_VIEW_BOX}>
      <Path
        d={AGENT_BOARD_MARK_PATH}
        fill="none"
        stroke={color}
        strokeWidth={AGENT_BOARD_MARK_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

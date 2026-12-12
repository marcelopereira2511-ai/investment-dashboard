import { InfoPopover } from '../../components/InfoPopover'

/** BUILD_PROMPT §7.4 — permanent popover with the formula, all bands, and the disclaimer sentence. */
export function ScoreExplanationPopover() {
  return (
    <InfoPopover label="How this score is calculated">
      <p className="mb-2 font-semibold">Score = TER × 0.35 + Tracking Diff × 0.35 + Domicile × 0.30</p>
      <table className="mb-2 w-full text-xs">
        <thead>
          <tr style={{ color: 'var(--color-text-muted)' }}>
            <th className="pr-2 text-left font-medium">Metric</th>
            <th className="text-right font-medium">10 / 8 / 6 / 4 / 2</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="pr-2">TER</td>
            <td className="text-right">&lt;0.15 / 0.15–0.25 / 0.25–0.35 / 0.35–0.50 / &gt;0.50%</td>
          </tr>
          <tr>
            <td className="pr-2">Tracking Diff (abs.)</td>
            <td className="text-right">&lt;0.05 / 0.05–0.15 / 0.15–0.30 / 0.30–0.50 / &gt;0.50%</td>
          </tr>
          <tr>
            <td className="pr-2">Domicile</td>
            <td className="text-right">IE/LU=10 · Other EU=6 · Non-EU=2</td>
          </tr>
        </tbody>
      </table>
      <p style={{ color: 'var(--color-text-muted)' }}>
        A missing metric is excluded and the remaining weights are re-normalised — it is never treated as zero.
        Informational metrics are shown for context and never affect the score.
      </p>
    </InfoPopover>
  )
}

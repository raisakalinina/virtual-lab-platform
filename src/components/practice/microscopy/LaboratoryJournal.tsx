import { species, type Organism } from './MicroorganismEngine'

export function LaboratoryJournal({ active, answer, observations, onAnswer, onPhoto, onFinish, savedCount }: {
  active?: Organism; answer?: string; observations: Organism[]; onAnswer: (choice: string) => void
  onPhoto: () => void; onFinish: () => void; savedCount: number
}) {
  return <section className="titration-report">
    <h2>Лабораторный журнал</h2>
    <div className="micro-journal-question">{active ? <OrganismQuestion active={active} answer={answer} onAnswer={onAnswer} />
      : <p>Нажмите на любой микроорганизм в поле зрения микроскопа. Здесь появится выбор группы.</p>}</div>
    {observations.length > 0 && <ul>{observations.map(o => <li key={o.id}>{species[o.species].name}</li>)}</ul>}
    <div className="practice-actions">
      <button className="secondary" onClick={onPhoto}>Сохранить микрофотографию{savedCount ? ' (' + savedCount + ')' : ''}</button>
      <button className="primary" onClick={onFinish}>Сформировать заключение</button>
    </div>
  </section>
}

export function OrganismQuestion({ active, answer, onAnswer }: {
  active: Organism; answer?: string; onAnswer: (choice: string) => void
}) {
  const info = species[active.species]
  return <div className="micro-identification">
      <p>К какой группе относится выбранный объект?</p>
      <div className="practice-actions">{Object.values(species).map(item =>
        <button className="secondary" key={item.group} aria-pressed={answer === item.group}
          onClick={() => onAnswer(item.group)}>{item.group}</button>)}</div>
      {answer && <div className="micro-identity" role="status">
        <h3>{info.name}</h3>
        <p>{answer === info.group ? 'Группа определена верно.' : 'Правильная группа: ' + info.group + '.'}</p>
        <p>{info.traits} {info.motion}</p>
      </div>}
    </div>
}

export function ExperimentResults({ sample, issues, observations }: {
  sample: number; issues: string[]; observations: Organism[]
}) {
  return <section className="titration-report">
    <h2>Заключение</h2>
    <p>Исследован образец воды №{sample + 1}. Обнаружены: {[...new Set(observations.map(o => species[o.species].name))].join(', ')}.</p>
    {issues.length ? <ul>{issues.map(issue => <li key={issue}>{issue}</li>)}</ul>
      : <p>Препарат пригоден для наблюдения. Исследование началось с малого увеличения, изображение было в фокусе.</p>}
  </section>
}


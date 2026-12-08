import type { Ref } from 'react'
import { Check } from 'lucide-react'
import type { QuizAnswer, QuizOption, QuizQuestion } from '@/types/quiz'

export function isValidAnswer(question: QuizQuestion, answer?: QuizAnswer) {
  if (!answer) return false
  if (question.type === 'LIKERT_SCALE') {
    return 'value' in answer && question.options.some(({ value }) => value === answer.value)
  }
  if (!('optionIds' in answer)) return false
  const ids = new Set(answer.optionIds)
  const options = question.options.filter(({ id }) => ids.has(id))
  return ids.size > 0 && ids.size === answer.optionIds.length && options.length === ids.size &&
    (question.type !== 'SINGLE_CHOICE' || ids.size === 1) &&
    (question.maxSelections === null || ids.size <= question.maxSelections) &&
    (ids.size === 1 || !options.some(({ isExclusive }) => isExclusive))
}

export function QuestionInput({ question, answer, legend, pending, onChange }: {
  question: QuizQuestion
  answer?: QuizAnswer
  legend: Ref<HTMLLegendElement>
  pending: boolean
  onChange: (answer: QuizAnswer) => void
}) {
  const multiple = question.type === 'MULTIPLE_CHOICE'
  const likert = question.type === 'LIKERT_SCALE'
  const ids = new Set(answer && 'optionIds' in answer ? answer.optionIds : [])
  const selectedValue = answer && 'value' in answer ? answer.value : undefined
  const selectedExclusive = question.options.some(({ id, isExclusive }) => ids.has(id) && isExclusive)
  const atLimit = multiple && question.maxSelections !== null && ids.size >= question.maxSelections
  const hint = likert ? 'Chọn mức độ đồng ý của bạn.' : multiple
    ? question.maxSelections === null ? 'Có thể chọn nhiều đáp án.' : 'Chọn tối đa ' + question.maxSelections + ' đáp án.'
    : 'Chọn một đáp án.'

  function select(option: QuizOption) {
    if (likert && option.value !== undefined) {
      onChange({ value: option.value })
    } else if (!multiple) {
      onChange({ optionIds: [option.id] })
    } else if (ids.has(option.id)) {
      onChange({ optionIds: [...ids].filter((id) => id !== option.id) })
    } else if (option.isExclusive || selectedExclusive) {
      onChange({ optionIds: [option.id] })
    } else if (!atLimit) {
      onChange({ optionIds: [...ids, option.id] })
    }
  }

  const hintId = 'question-instruction-' + question.id
  return (
    <fieldset disabled={pending} className="quiz-options" aria-describedby={hintId}>
      <legend ref={legend} tabIndex={-1}>{question.content}</legend>
      <div className="orientation-question-hint" id={hintId}>
        <span>{hint}</span>
        {multiple && <span className="chip theme-blue" role="status">
          Đã chọn {ids.size}{question.maxSelections !== null ? '/' + question.maxSelections : ''}
        </span>}
      </div>
      {likert ? <div className="orientation-likert">
        {question.options.map((option) => <label key={option.id} className="orientation-likert-option">
          <input type="radio" name={'question-' + question.id}
            checked={selectedValue === option.value} onChange={() => select(option)} />
          <span className="orientation-likert-number">{option.value}</span>
          <span className="orientation-likert-label">{option.content}</span>
        </label>)}
      </div> : question.options.map((option) => {
        const selected = ids.has(option.id)
        const disabled = atLimit && !selected && !option.isExclusive && !selectedExclusive
        return <label className={'quiz-option' + (selected ? ' is-selected' : '')} key={option.id}>
          <input type={multiple ? 'checkbox' : 'radio'} name={'question-' + question.id} checked={selected}
            disabled={disabled} onChange={() => select(option)} />
          <span>{option.content}</span>{selected && <Check size={19} aria-hidden="true" />}
        </label>
      })}
    </fieldset>
  )
}

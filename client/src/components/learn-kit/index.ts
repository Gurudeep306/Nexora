/* The shared learning parts (docs/redesign/03-learn.md §A). Every learning
   page under Nexora Ink builds from these; styles in learn-kit.css, all
   under :root[data-ui='ink']. */
import './learn-kit.css'
export { IndexRow, IndexRowSkeleton, type IndexRowProps } from './IndexRow'
export { useRowKeys } from './useRowKeys'
export { StateGlyph, type StateGlyphProps } from './StateGlyph'
export { ReadingLine, type ReadingLineProps, type ReadingLineMore } from './ReadingLine'
export { ChapterFold, ChapterFoldSkeleton, type ChapterFoldProps } from './ChapterFold'
export { ToolRow, type Tool, type ToolRowProps } from './ToolRow'
export { PageStepper, type PageStepperProps, type StepperPage } from './PageStepper'
export { EndBlock, type EndBlockProps, type LessonLink } from './EndBlock'
export { CheckQuestion, type CheckQuestionProps, type CheckOption } from './CheckQuestion'
export { CoachPopover, type CoachStep } from './CoachPopover'
export { HoverPreview, type PreviewFacts } from './HoverPreview'
export { TimeLeft } from './TimeLeft'
export { LevelMeter } from './LevelMeter'
export { coachDone, cycleTimeLeft, readingPace, recordSession, restartCoach, setAllFolds } from './store'
export * from './logic'

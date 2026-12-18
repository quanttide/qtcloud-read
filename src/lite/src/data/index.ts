import { Course, CourseSpec, buildCourse } from './course'
import { TRADE_COURSE_SPEC } from './courses/trade'

export * from './course'

/* 新用户默认课程 */
export const DEFAULT_COURSE_ID = 'trade'

/* 内置课程注册表：新增课程只需在此登记对应的 CourseSpec */
const REGISTERED: CourseSpec[] = [TRADE_COURSE_SPEC]

const registry: Record<string, Course> = {}
for (const spec of REGISTERED) {
  if (registry[spec.id]) {
    throw new Error(`duplicate course id: ${spec.id}`)
  }
  registry[spec.id] = buildCourse(spec)
}

export const COURSES: Record<string, Course> = registry
export const COURSE_IDS: string[] = Object.keys(registry)
export const COURSE_LIST: Course[] = COURSE_IDS.map((id) => registry[id])

export function hasCourse(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(registry, id)
}

/* 明确查找课程，未知 id 直接报错；状态恢复层负责把未知 id 回落到默认课程。 */
export function getCourse(id: string): Course {
  if (!hasCourse(id)) {
    throw new Error(`unknown course: ${id}`)
  }
  return registry[id]
}

export function defaultCourse(): Course {
  return getCourse(DEFAULT_COURSE_ID)
}

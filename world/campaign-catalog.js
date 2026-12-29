import {campaignZh} from './campaign-zh.js'
import {campaignMath} from './campaign-math.js'
import {campaignEn} from './campaign-en.js'
export const campaigns=Object.freeze({...campaignZh,...campaignMath,...campaignEn})
export const campaignOf=(grade,id)=>campaigns[grade+':'+id]||null

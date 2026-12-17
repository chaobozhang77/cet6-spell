/* 听力选项扫读数据
   一组 = 一道听力题的 4 个选项
   opts 每项 = [完整选项, 真正需要扫的差异片段]
   目的不是"读懂"，是练「15 秒内找到四个选项的差异点」
   cat: 对话 / 篇章 / 讲座      sec: 基准秒数
*/
window.SCAN = [

/* ================= 长对话 18 组（每题 15 秒） ================= */
{cat:'对话', sec:15, type:'原因', ask:'女士为什么改期？',
 opts:[
  ['She has to look after her sister.', 'look after her sister'],
  ['She has to attend a job interview.', 'attend a job interview'],
  ['She has to finish a report by Friday.', 'finish a report by Friday'],
  ['She has to see a doctor in Boston.', 'see a doctor in Boston']
 ]},

{cat:'对话', sec:15, type:'行为', ask:'男士接下来会做什么？',
 opts:[
  ['He will call the travel agency.', 'call the travel agency'],
  ['He will book a room online.', 'book a room online'],
  ['He will write to the manager.', 'write to the manager'],
  ['He will visit the office tomorrow.', 'visit the office tomorrow']
 ]},

{cat:'对话', sec:15, type:'地点', ask:'对话最可能发生在哪里？',
 opts:[
  ['At a university bookstore.', 'university bookstore'],
  ['At a medical clinic.', 'medical clinic'],
  ['At a railway station.', 'railway station'],
  ['At a computer repair shop.', 'computer repair shop']
 ]},

{cat:'对话', sec:15, type:'数字', ask:'女士要付多少钱？',
 opts:[
  ['She will pay twenty dollars in cash.', 'twenty'],
  ['She will pay thirty-five dollars in cash.', 'thirty-five'],
  ['She will pay fifty dollars by card.', 'fifty'],
  ['She will pay sixty dollars by card.', 'sixty']
 ]},

{cat:'对话', sec:15, type:'态度', ask:'男士对这项计划的态度如何？',
 opts:[
  ['He is strongly opposed to it.', 'strongly opposed'],
  ['He is quite optimistic about it.', 'quite optimistic'],
  ['He is rather doubtful about it.', 'rather doubtful'],
  ['He is completely indifferent to it.', 'completely indifferent']
 ]},

{cat:'对话', sec:15, type:'建议', ask:'女士建议男士做什么？',
 opts:[
  ['Apply for a part-time job on campus.', 'Apply for a part-time job on campus'],
  ['Change his major before graduation.', 'Change his major before graduation'],
  ['Take the course in the summer term.', 'Take the course in the summer term'],
  ['Ask his professor for an extension.', 'Ask his professor for an extension']
 ]},

{cat:'对话', sec:15, type:'原因', ask:'男士为什么迟到了？',
 opts:[
  ['Because the subway broke down.', 'the subway broke down'],
  ['Because he overslept this morning.', 'he overslept this morning'],
  ['Because the traffic was unusually heavy.', 'the traffic was unusually heavy'],
  ['Because he went to the wrong building.', 'he went to the wrong building']
 ]},

{cat:'对话', sec:15, type:'人物关系', ask:'说话人之间是什么关系？',
 opts:[
  ['Interviewer and applicant.', 'Interviewer and applicant'],
  ['Professor and student.', 'Professor and student'],
  ['Doctor and patient.', 'Doctor and patient'],
  ['Customer and salesperson.', 'Customer and salesperson']
 ]},

{cat:'对话', sec:15, type:'行为', ask:'男士打算怎么解决这个问题？',
 opts:[
  ['By borrowing money from his parents.', 'borrowing money from his parents'],
  ['By taking a second job at weekends.', 'taking a second job at weekends'],
  ['By cutting down on daily expenses.', 'cutting down on daily expenses'],
  ['By applying for a student loan.', 'applying for a student loan']
 ]},

{cat:'对话', sec:15, type:'细节', ask:'关于这本书，哪项正确？',
 opts:[
  ['It was published in nineteen eighty.', 'published in nineteen eighty'],
  ['It has been translated into ten languages.', 'translated into ten languages'],
  ['It was written by a Nobel Prize winner.', 'written by a Nobel Prize winner'],
  ['It sold over a million copies worldwide.', 'sold over a million copies worldwide']
 ]},

{cat:'对话', sec:15, type:'时间', ask:'会议什么时候开始？',
 opts:[
  ["At nine o'clock on Monday morning.", "nine o'clock on Monday morning"],
  ['At half past ten on Tuesday morning.', 'half past ten on Tuesday morning'],
  ["At two o'clock on Wednesday afternoon.", "two o'clock on Wednesday afternoon"],
  ["At four o'clock on Friday afternoon.", "four o'clock on Friday afternoon"]
 ]},

{cat:'对话', sec:15, type:'原因', ask:'女士为什么选择这个专业？',
 opts:[
  ['Because she was inspired by her teacher.', 'she was inspired by her teacher'],
  ['Because her parents both worked in the field.', 'her parents both worked in the field'],
  ['Because it offered the best scholarship.', 'it offered the best scholarship'],
  ['Because she wanted to travel abroad.', 'she wanted to travel abroad']
 ]},

{cat:'对话', sec:15, type:'行为', ask:'男士对女士的请求作何回应？',
 opts:[
  ['He agreed to help her with the survey.', 'agreed to help her with the survey'],
  ['He refused to lend her his car.', 'refused to lend her his car'],
  ['He promised to call her back later.', 'promised to call her back later'],
  ['He suggested she ask someone else.', 'suggested she ask someone else']
 ]},

{cat:'对话', sec:15, type:'细节', ask:'听众需要提前做什么准备？',
 opts:[
  ['They should read two chapters in advance.', 'read two chapters in advance'],
  ['They should bring a printed handout.', 'bring a printed handout'],
  ['They should submit a topic by Friday.', 'submit a topic by Friday'],
  ['They should form groups of four.', 'form groups of four']
 ]},

{cat:'对话', sec:15, type:'数字', ask:'课程持续多长时间？',
 opts:[
  ['It lasts for six weeks.', 'six'],
  ['It lasts for eight weeks.', 'eight'],
  ['It lasts for ten weeks.', 'ten'],
  ['It lasts for twelve weeks.', 'twelve']
 ]},

{cat:'对话', sec:15, type:'建议', ask:'女士给了什么建议？',
 opts:[
  ['Try the new restaurant near the station.', 'Try the new restaurant near the station'],
  ['Take the earlier train to avoid the crowd.', 'Take the earlier train to avoid the crowd'],
  ['Book the tickets a week in advance.', 'Book the tickets a week in advance'],
  ['Check the website before leaving home.', 'Check the website before leaving home']
 ]},

{cat:'对话', sec:15, type:'原因', ask:'男士为什么不参加聚会？',
 opts:[
  ['He has to work overtime tonight.', 'work overtime tonight'],
  ['He is not feeling well today.', 'not feeling well today'],
  ['He has already made other plans.', 'already made other plans'],
  ['He does not know the host well.', 'does not know the host well']
 ]},

{cat:'对话', sec:15, type:'细节', ask:'男士需要带什么？',
 opts:[
  ['A copy of his passport.', 'A copy of his passport'],
  ['Two recent photographs.', 'Two recent photographs'],
  ['A letter of recommendation.', 'A letter of recommendation'],
  ['A completed application form.', 'A completed application form']
 ]},

/* ================= 听力篇章 18 组（每题 15 秒） ================= */
{cat:'篇章', sec:15, type:'主旨', ask:'这篇文章主要讲什么？',
 opts:[
  ['How to choose a career after graduation.', 'How to choose a career after graduation'],
  ['Why sleep matters for memory.', 'Why sleep matters for memory'],
  ['How cities can reduce air pollution.', 'How cities can reduce air pollution'],
  ['Why small businesses so often fail.', 'Why small businesses so often fail']
 ]},

{cat:'篇章', sec:15, type:'细节', ask:'研究的主要发现是什么？',
 opts:[
  ['The program reduced dropout rates by half.', 'reduced dropout rates by half'],
  ['The program improved test scores slightly.', 'improved test scores slightly'],
  ['The program failed to attract students.', 'failed to attract students'],
  ['The program cost far more than expected.', 'cost far more than expected']
 ]},

{cat:'篇章', sec:15, type:'原因', ask:'作者认为问题出在哪？',
 opts:[
  ['The government cut the budget.', 'cut the budget'],
  ['The staff lacked proper training.', 'lacked proper training'],
  ['The rules were never enforced.', 'were never enforced'],
  ['The equipment was out of date.', 'was out of date']
 ]},

{cat:'篇章', sec:15, type:'数字', ask:'文中提到多少比例的受访者？',
 opts:[
  ['About one third of them.', 'one third'],
  ['About half of them.', 'half'],
  ['About two thirds of them.', 'two thirds'],
  ['About nine out of ten.', 'nine out of ten']
 ]},

{cat:'篇章', sec:15, type:'态度', ask:'专家对这项技术的态度是？',
 opts:[
  ['Hopeful but cautious.', 'Hopeful but cautious'],
  ['Entirely enthusiastic.', 'Entirely enthusiastic'],
  ['Openly critical.', 'Openly critical'],
  ['Completely neutral.', 'Completely neutral']
 ]},

{cat:'篇章', sec:15, type:'细节', ask:'关于新规定，哪项正确？',
 opts:[
  ['It will take effect next January.', 'take effect next January'],
  ['It applies only to large companies.', 'applies only to large companies'],
  ['It replaces the old tax system.', 'replaces the old tax system'],
  ['It was written by a group of experts.', 'was written by a group of experts']
 ]},

{cat:'篇章', sec:15, type:'目的', ask:'文中提到的实验目的是什么？',
 opts:[
  ['To test how people respond to stress.', 'test how people respond to stress'],
  ['To compare two teaching methods.', 'compare two teaching methods'],
  ['To measure the cost of recycling.', 'measure the cost of recycling'],
  ['To explain why bees are disappearing.', 'explain why bees are disappearing']
 ]},

{cat:'篇章', sec:15, type:'原因', ask:'为什么这种鸟的数量在下降？',
 opts:[
  ['They are losing their nesting sites.', 'losing their nesting sites'],
  ['They are hunted for their feathers.', 'hunted for their feathers'],
  ['They face competition from new species.', 'face competition from new species'],
  ['They are affected by a deadly virus.', 'affected by a deadly virus']
 ]},

{cat:'篇章', sec:15, type:'细节', ask:'该课程的最大特点是？',
 opts:[
  ['It is taught entirely online.', 'taught entirely online'],
  ['It requires no previous experience.', 'requires no previous experience'],
  ['It lasts less than a month.', 'lasts less than a month'],
  ['It is free for local residents.', 'is free for local residents']
 ]},

{cat:'篇章', sec:15, type:'原因', ask:'许多年轻人离开家乡的原因是？',
 opts:[
  ['They want better job opportunities.', 'better job opportunities'],
  ['They dislike the local climate.', 'dislike the local climate'],
  ['They are forced to leave for school.', 'forced to leave for school'],
  ['They follow their families abroad.', 'follow their families abroad']
 ]},

{cat:'篇章', sec:15, type:'主旨', ask:'这段材料最适合讲给谁听？',
 opts:[
  ['First-year university students.', 'First-year university students'],
  ['Professional athletes.', 'Professional athletes'],
  ['Small business owners.', 'Small business owners'],
  ['Primary school teachers.', 'Primary school teachers']
 ]},

{cat:'篇章', sec:15, type:'细节', ask:'根据短文，下列哪项不是原因？',
 opts:[
  ['The price of fuel has risen.', 'price of fuel has risen'],
  ['The demand for housing has grown.', 'demand for housing has grown'],
  ['The supply of skilled workers is low.', 'supply of skilled workers is low'],
  ['The interest rate has dropped.', 'interest rate has dropped']
 ]},

{cat:'篇章', sec:15, type:'数字', ask:'这家公司今年增长了多少？',
 opts:[
  ['It grew by about twelve percent.', 'twelve percent'],
  ['It grew by about twenty percent.', 'twenty percent'],
  ['It grew by about thirty percent.', 'thirty percent'],
  ['It grew by about fifteen percent.', 'fifteen percent']
 ]},

{cat:'篇章', sec:15, type:'态度', ask:'作者对网上学习持什么看法？',
 opts:[
  ['It can never replace real classrooms.', 'never replace real classrooms'],
  ['It is the best way to save money.', 'the best way to save money'],
  ['It works well for busy adults.', 'works well for busy adults'],
  ['It is still too early to judge.', 'still too early to judge']
 ]},

{cat:'篇章', sec:15, type:'细节', ask:'新系统的主要缺点是？',
 opts:[
  ['It is expensive to maintain.', 'expensive to maintain'],
  ['It is difficult to learn.', 'difficult to learn'],
  ['It breaks down frequently.', 'breaks down frequently'],
  ['It cannot handle large data.', 'cannot handle large data']
 ]},

{cat:'篇章', sec:15, type:'时间', ask:'这项研究持续了多久？',
 opts:[
  ['It took three years to complete.', 'three'],
  ['It took five years to complete.', 'five'],
  ['It took eight years to complete.', 'eight'],
  ['It took ten years to complete.', 'ten']
 ]},

{cat:'篇章', sec:15, type:'细节', ask:'根据短文，志愿者需要做什么？',
 opts:[
  ['They must attend a training session.', 'attend a training session'],
  ['They must work at least ten hours.', 'work at least ten hours'],
  ['They must speak a second language.', 'speak a second language'],
  ['They must be over eighteen years old.', 'be over eighteen years old']
 ]},

{cat:'篇章', sec:15, type:'主旨', ask:'作者写这篇文章的目的是？',
 opts:[
  ['To warn readers about a hidden danger.', 'To warn readers about a hidden danger'],
  ['To persuade readers to buy a product.', 'To persuade readers to buy a product'],
  ['To describe a recent scientific discovery.', 'To describe a recent scientific discovery'],
  ['To compare two competing theories.', 'To compare two competing theories']
 ]},

/* ================= 讲座 20 组（每题 20 秒） ================= */
{cat:'讲座', sec:20, type:'主旨', ask:'这场讲座主要讨论什么？',
 opts:[
  ['The history of the modern museum.', 'The history of the modern museum'],
  ['How cities can become more livable.', 'How cities can become more livable'],
  ['The psychology of consumer choice.', 'The psychology of consumer choice'],
  ['Why so many languages disappear.', 'Why so many languages disappear']
 ]},

{cat:'讲座', sec:20, type:'细节', ask:'讲座谈到的新技术有什么用？',
 opts:[
  ['It enables researchers to track animal migration.', 'track animal migration'],
  ['It helps farmers predict extreme weather.', 'predict extreme weather'],
  ['It allows cities to cut traffic congestion.', 'cut traffic congestion'],
  ['It provides evidence for climate policy.', 'evidence for climate policy']
 ]},

{cat:'讲座', sec:20, type:'原因', ask:'讲座谈到的问题根源是什么？',
 opts:[
  ['The rapid growth of urban populations.', 'rapid growth of urban populations'],
  ['The lack of public funding.', 'lack of public funding'],
  ['The decline of traditional industries.', 'decline of traditional industries'],
  ['The rising cost of energy.', 'rising cost of energy']
 ]},

{cat:'讲座', sec:20, type:'顺序', ask:'讲座提到的第一个阶段是什么？',
 opts:[
  ['Collecting data from local schools.', 'Collecting data from local schools'],
  ['Recruiting volunteers from the community.', 'Recruiting volunteers from the community'],
  ['Building a network of sensors.', 'Building a network of sensors'],
  ['Training teachers in new methods.', 'Training teachers in new methods']
 ]},

{cat:'讲座', sec:20, type:'态度', ask:'教授对学生提问的态度如何？',
 opts:[
  ['He welcomes questions during the lecture.', 'questions during the lecture'],
  ['He prefers students to ask after class.', 'students to ask after class'],
  ['He finds most questions distracting.', 'most questions distracting'],
  ['He answers only written questions.', 'only written questions']
 ]},

{cat:'讲座', sec:20, type:'细节', ask:'该实验的结果说明了什么？',
 opts:[
  ['The brain keeps working during sleep.', 'The brain keeps working during sleep'],
  ['Memory improves with regular exercise.', 'Memory improves with regular exercise'],
  ['Stress has no effect on performance.', 'Stress has no effect on performance'],
  ['Children learn faster than adults.', 'Children learn faster than adults']
 ]},

{cat:'讲座', sec:20, type:'数字', ask:'讲座提到多少种物种受到影响？',
 opts:[
  ['More than two hundred species.', 'two hundred'],
  ['More than five hundred species.', 'five hundred'],
  ['More than eight hundred species.', 'eight hundred'],
  ['More than a thousand species.', 'a thousand']
 ]},

{cat:'讲座', sec:20, type:'细节', ask:'这个理论最初由谁提出？',
 opts:[
  ['A biologist in the nineteenth century.', 'biologist in the nineteenth century'],
  ['A physicist working in Germany.', 'physicist working in Germany'],
  ['A group of economists in Britain.', 'group of economists in Britain'],
  ['An engineer from the United States.', 'engineer from the United States']
 ]},

{cat:'讲座', sec:20, type:'因果', ask:'这种变化带来了什么后果？',
 opts:[
  ['It made the whole process much cheaper.', 'made the whole process much cheaper'],
  ['It raised serious safety concerns.', 'raised serious safety concerns'],
  ['It slowed down the research badly.', 'slowed down the research badly'],
  ['It created thousands of new jobs.', 'created thousands of new jobs']
 ]},

{cat:'讲座', sec:20, type:'细节', ask:'关于睡眠，讲座谈到什么？',
 opts:[
  ['Adults need seven to nine hours a night.', 'Adults need seven to nine hours a night'],
  ['Teenagers need less sleep than adults.', 'Teenagers need less sleep than adults'],
  ["Naps can replace a full night's sleep.", "Naps can replace a full night's sleep"],
  ['Sleep quality matters more than length.', 'Sleep quality matters more than length']
 ]},

{cat:'讲座', sec:20, type:'比较', ask:'两种方法的区别在于什么？',
 opts:[
  ['The first is cheaper but less accurate.', 'The first is cheaper but less accurate'],
  ['The second is faster but more expensive.', 'The second is faster but more expensive'],
  ['The first works only in small cities.', 'The first works only in small cities'],
  ['The second requires far more manpower.', 'The second requires far more manpower']
 ]},

{cat:'讲座', sec:20, type:'细节', ask:'讲座举那个例子是为了说明什么？',
 opts:[
  ['How quickly ideas can spread online.', 'How quickly ideas can spread online'],
  ['Why old habits are so hard to break.', 'Why old habits are so hard to break'],
  ['How much money advertising can save.', 'How much money advertising can save'],
  ['Why young people distrust the media.', 'Why young people distrust the media']
 ]},

{cat:'讲座', sec:20, type:'原因', ask:'为什么这类建筑更节能？',
 opts:[
  ['They use materials that store heat.', 'use materials that store heat'],
  ['They are built below the ground.', 'are built below the ground'],
  ['They rely entirely on solar panels.', 'rely entirely on solar panels'],
  ['They have very few windows.', 'have very few windows']
 ]},

{cat:'讲座', sec:20, type:'细节', ask:'讲座谈到的调查覆盖了哪些人？',
 opts:[
  ['Workers in the manufacturing sector.', 'Workers in the manufacturing sector'],
  ['Students from three different countries.', 'Students from three different countries'],
  ['Retired people living in rural areas.', 'Retired people living in rural areas'],
  ['Parents of children under five.', 'Parents of children under five']
 ]},

{cat:'讲座', sec:20, type:'主旨', ask:'教授认为这门课的价值在于？',
 opts:[
  ['It teaches students how to think critically.', 'teaches students how to think critically'],
  ['It prepares students for well-paid jobs.', 'prepares students for well-paid jobs'],
  ['It connects students with local companies.', 'connects students with local companies'],
  ['It gives students a chance to travel.', 'gives students a chance to travel']
 ]},

{cat:'讲座', sec:20, type:'细节', ask:'讲座提到了哪项传统做法？',
 opts:[
  ['Farmers shared their tools with neighbours.', 'Farmers shared their tools with neighbours'],
  ['Villagers gathered to tell stories at night.', 'Villagers gathered to tell stories at night'],
  ['Children were taught at home by parents.', 'Children were taught at home by parents'],
  ['Women prepared food for the whole village.', 'Women prepared food for the whole village']
 ]},

{cat:'讲座', sec:20, type:'数字', ask:'这个地区的人口在过去十年变化如何？',
 opts:[
  ['It fell by nearly a quarter.', 'fell by nearly a quarter'],
  ['It fell by nearly a third.', 'fell by nearly a third'],
  ['It rose by nearly a quarter.', 'rose by nearly a quarter'],
  ['It rose by nearly a third.', 'rose by nearly a third']
 ]},

{cat:'讲座', sec:20, type:'细节', ask:'讲座最后提到了什么建议？',
 opts:[
  ['Start with small changes in daily habits.', 'Start with small changes in daily habits'],
  ['Wait until the technology becomes cheaper.', 'Wait until the technology becomes cheaper'],
  ['Focus on policy rather than behaviour.', 'Focus on policy rather than behaviour'],
  ['Let local communities decide on their own.', 'Let local communities decide on their own']
 ]},

{cat:'讲座', sec:20, type:'因果', ask:'这一政策的直接影响是？',
 opts:[
  ['It increased the number of small farms.', 'increased the number of small farms'],
  ['It reduced the use of chemical fertilizers.', 'reduced the use of chemical fertilizers'],
  ['It forced many farmers to leave the land.', 'forced many farmers to leave the land'],
  ["It doubled the country's food exports.", "doubled the country's food exports"]
 ]},

{cat:'讲座', sec:20, type:'细节', ask:'关于这项研究的方法，哪项正确？',
 opts:[
  ['The data were collected over ten years.', 'collected over ten years'],
  ['The sample included one thousand people.', 'included one thousand people'],
  ['The interviews were held in six cities.', 'held in six cities'],
  ['The results were checked by two teams.', 'checked by two teams']
 ]}

];

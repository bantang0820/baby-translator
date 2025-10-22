// 应用状态
const state = {
    currentQuestion: 0,
    answers: [],
    initialStatus: '',
    totalQuestions: 5
};

// 问题流程配置
const questionFlows = {
    // 饥饿相关
    hunger: [
        {
            question: "宝宝上一次吃奶/吃饭是什么时候？",
            options: [
                { text: "1小时内", value: "recent", next: "hunger_amount" },
                { text: "1-2小时前", value: "normal", next: "hunger_amount" },
                { text: "2-3小时前", value: "long", next: "hunger_confirm" },
                { text: "超过3小时", value: "verylong", next: "hunger_confirm" }
            ]
        },
        {
            id: "hunger_amount",
            question: "宝宝这次吃得怎么样？",
            options: [
                { text: "吃得很饱", value: "full", next: "other_check" },
                { text: "只吃了一点", value: "little", next: "hunger_confirm" },
                { text: "正常食量", value: "normal", next: "growth_spurt" },
                { text: "不太确定", value: "unsure", next: "hunger_confirm" }
            ]
        },
        {
            id: "hunger_confirm",
            question: "宝宝有这些饥饿信号吗？",
            options: [
                { text: "吃手指、吸吮动作", value: "yes_signals", next: "result_hunger" },
                { text: "嘴巴寻找乳头", value: "yes_rooting", next: "result_hunger" },
                { text: "哭声急促有力", value: "yes_crying", next: "result_hunger" },
                { text: "没有明显信号", value: "no", next: "other_check" }
            ]
        },
        {
            id: "growth_spurt",
            question: "宝宝最近是否吃得比平时多？",
            options: [
                { text: "是的，明显增加", value: "yes", next: "result_growth_spurt" },
                { text: "没有变化", value: "no", next: "other_check" }
            ]
        }
    ],

    // 困倦相关
    sleepy: [
        {
            question: "宝宝距离上次睡醒过了多久？",
            options: [
                { text: "30分钟内", value: "short", next: "sleep_quality" },
                { text: "1-2小时", value: "normal", next: "sleep_signs" },
                { text: "2-3小时", value: "long", next: "sleep_confirm" },
                { text: "超过3小时", value: "verylong", next: "sleep_confirm" }
            ]
        },
        {
            id: "sleep_quality",
            question: "上一觉睡得怎么样？",
            options: [
                { text: "睡得很好很沉", value: "good", next: "other_check" },
                { text: "睡得不踏实", value: "bad", next: "sleep_confirm" },
                { text: "只睡了一小会", value: "short", next: "sleep_confirm" }
            ]
        },
        {
            id: "sleep_signs",
            question: "宝宝有这些困倦信号吗？",
            options: [
                { text: "揉眼睛、打哈欠", value: "yes_tired", next: "result_sleepy" },
                { text: "目光呆滞、不愿互动", value: "yes_dazed", next: "result_sleepy" },
                { text: "烦躁不安", value: "yes_fussy", next: "result_sleepy" },
                { text: "没有这些信号", value: "no", next: "other_check" }
            ]
        },
        {
            id: "sleep_confirm",
            question: "宝宝的哭声是什么样的？",
            options: [
                { text: "断断续续、哼唧", value: "whimper", next: "result_sleepy" },
                { text: "持续哭闹", value: "continuous", next: "result_overtired" },
                { text: "尖锐哭声", value: "sharp", next: "discomfort_check" }
            ]
        }
    ],

    // 哭闹流程
    crying: [
        {
            question: "宝宝是什么时候开始哭的？",
            options: [
                { text: "刚吃完奶就哭", value: "after_feeding", next: "crying_feeding" },
                { text: "睡醒了就哭", value: "after_sleep", next: "crying_sleep" },
                { text: "已经哭了很久", value: "long_time", next: "crying_duration" },
                { text: "不确定", value: "unsure", next: "crying_intensity" }
            ]
        },
        {
            id: "crying_feeding",
            question: "宝宝吃奶时有这些情况吗？",
            options: [
                { text: "吐奶、溢奶", value: "spitting", next: "result_reflux" },
                { text: "吃得很少就不吃了", value: "little", next: "result_hunger" },
                { text: "吃得很饱", value: "full", next: "crying_body" }
            ]
        },
        {
            id: "crying_sleep",
            question: "上一觉睡了多久？",
            options: [
                { text: "睡了很久", value: "long", next: "result_hunger" },
                { text: "只睡了一小会", value: "short", next: "result_sleepy" },
                { text: "睡得很不踏实", value: "restless", next: "crying_body" }
            ]
        },
        {
            id: "crying_duration",
            question: "哭的时候有没有这些表现？",
            options: [
                { text: "蹬腿、身体扭动", value: "kicking", next: "result_gas" },
                { text: "身体打挺、弓背", value: "arching", next: "result_gas" },
                { text: "抓脸、抓耳朵", value: "scratching", next: "crying_discomfort" },
                { text: "没有特别动作", value: "none", next: "crying_intensity" }
            ]
        },
        {
            id: "crying_intensity",
            question: "宝宝的哭声是什么样的？",
            options: [
                { text: "尖锐、刺耳", value: "sharp", next: "crying_urgent" },
                { text: "断断续续、哼唧", value: "whimper", next: "result_sleepy" },
                { text: "急促有力", value: "strong", next: "result_hunger" },
                { text: "持续不停", value: "continuous", next: "crying_body" }
            ]
        },
        {
            id: "crying_urgent",
            question: "赶紧检查一下，宝宝有这些情况吗？",
            options: [
                { text: "发烫、出汗", value: "fever", next: "result_fever" },
                { text: "呼吸急促、鼻塞", value: "breathing", next: "result_breathing" },
                { text: "肚子硬邦邦", value: "belly", next: "result_gas" },
                { text: "都没有", value: "none", next: "result_general" }
            ]
        },
        {
            id: "crying_body",
            question: "摸一下宝宝的身体，有什么发现吗？",
            options: [
                { text: "肚子鼓鼓的、硬", value: "belly", next: "result_gas" },
                { text: "身体发烫", value: "hot", next: "result_too_hot" },
                { text: "尿布湿了/红屁股", value: "diaper", next: "result_diaper" },
                { text: "都正常", value: "normal", next: "result_cuddle" }
            ]
        },
        {
            id: "crying_discomfort",
            question: "宝宝抓的是哪里？",
            options: [
                { text: "抓耳朵", value: "ear", next: "result_ear_infection" },
                { text: "抓脸、抓头", value: "face", next: "result_skin_irritation" },
                { text: "到处抓", value: "everywhere", next: "result_overstimulated" }
            ]
        }
    ],

    // 蹬腿扭动流程
    kicking: [
        {
            question: "宝宝什么时候蹬腿最厉害？",
            options: [
                { text: "吃奶时或吃完后", value: "feeding", next: "kicking_feeding" },
                { text: "哭的时候", value: "crying", next: "kicking_pain" },
                { text: "一直在蹬", value: "always", next: "kicking_check" }
            ]
        },
        {
            id: "kicking_feeding",
            question: "宝宝有这些表现吗？",
            options: [
                { text: "吐奶、打嗝", value: "spitting", next: "result_reflux" },
                { text: "脸涨红、用力", value: "straining", next: "result_gas" },
                { text: "哭闹不安", value: "fussy", next: "result_gas" }
            ]
        },
        {
            id: "kicking_pain",
            question: "摸摸宝宝的肚子，感觉怎么样？",
            options: [
                { text: "鼓鼓的、硬硬的", value: "bloated", next: "result_gas" },
                { text: "柔软正常", value: "soft", next: "kicking_other" }
            ]
        },
        {
            id: "kicking_check",
            question: "宝宝还有其他表现吗？",
            options: [
                { text: "身体打挺、弓背", value: "arching", next: "result_gas" },
                { text: "放屁、拉便便", value: "passing_gas", next: "result_gas" },
                { text: "只是蹬腿", value: "just_kicking", next: "kicking_other" }
            ]
        },
        {
            id: "kicking_other",
            question: "宝宝距离上次吃奶过了多久？",
            options: [
                { text: "很久没吃了", value: "long", next: "result_hunger" },
                { text: "刚吃完不久", value: "recent", next: "result_overstimulated" },
                { text: "正常时间", value: "normal", next: "result_general" }
            ]
        }
    ],

    // 吐奶流程
    spitting: [
        {
            question: "宝宝吐奶的情况是？",
            options: [
                { text: "吃完就吐，吐很多", value: "lots", next: "spitting_amount" },
                { text: "偶尔溢出一点", value: "little", next: "result_normal_spit" },
                { text: "喷射状吐奶", value: "projectile", next: "result_seek_doctor" }
            ]
        },
        {
            id: "spitting_amount",
            question: "吐奶时宝宝有这些表现吗？",
            options: [
                { text: "很难受、哭闹", value: "uncomfortable", next: "result_reflux" },
                { text: "没什么反应", value: "fine", next: "spitting_frequency" },
                { text: "呛咳、脸红", value: "choking", next: "result_reflux" }
            ]
        },
        {
            id: "spitting_frequency",
            question: "这种情况多久发生一次？",
            options: [
                { text: "每次吃奶都吐", value: "always", next: "result_reflux" },
                { text: "偶尔吐", value: "sometimes", next: "result_normal_spit" },
                { text: "最近才开始", value: "recent", next: "result_reflux" }
            ]
        }
    ],

    // 不肯吃奶流程
    refusing_milk: [
        {
            question: "宝宝多久没好好吃奶了？",
            options: [
                { text: "这一顿不吃", value: "one_feeding", next: "refusing_check" },
                { text: "一整天都不好好吃", value: "all_day", next: "refusing_sick" },
                { text: "最近几天都这样", value: "days", next: "refusing_sick" }
            ]
        },
        {
            id: "refusing_check",
            question: "宝宝有这些情况吗？",
            options: [
                { text: "刚睡醒，还迷糊", value: "sleepy", next: "result_sleepy" },
                { text: "吃了一点就不吃了", value: "little", next: "refusing_reason" },
                { text: "根本不张嘴", value: "refuses", next: "refusing_sick" }
            ]
        },
        {
            id: "refusing_sick",
            question: "宝宝还有其他不舒服的表现吗？",
            options: [
                { text: "鼻塞、流鼻涕", value: "stuffy", next: "result_cold" },
                { text: "发烫、精神不好", value: "fever", next: "result_fever" },
                { text: "嘴里有白点", value: "thrush", next: "result_thrush" },
                { text: "没有其他症状", value: "none", next: "refusing_reason" }
            ]
        },
        {
            id: "refusing_reason",
            question: "想想看，可能是什么原因？",
            options: [
                { text: "刚吃过辅食/零食", value: "fed", next: "result_not_hungry" },
                { text: "环境太吵、太亮", value: "distracted", next: "result_overstimulated" },
                { text: "想不出原因", value: "unknown", next: "result_general" }
            ]
        }
    ],

    // 出汗发热流程
    hot_sweaty: [
        {
            question: "宝宝现在的体温大概是？",
            options: [
                { text: "摸着很烫，可能发烧", value: "fever", next: "hot_fever" },
                { text: "有点热，但不算烫", value: "warm", next: "hot_check" },
                { text: "没量不确定", value: "unsure", next: "hot_symptoms" }
            ]
        },
        {
            id: "hot_fever",
            question: "宝宝还有这些症状吗？",
            options: [
                { text: "精神不好、没力气", value: "lethargic", next: "result_fever" },
                { text: "鼻塞、咳嗽", value: "cold", next: "result_cold" },
                { text: "精神还可以", value: "ok", next: "result_mild_fever" },
                { text: "其他异常", value: "other", next: "result_seek_doctor" }
            ]
        },
        {
            id: "hot_check",
            question: "检查一下，是不是这些原因？",
            options: [
                { text: "穿太多/盖太厚", value: "overdressed", next: "result_too_hot" },
                { text: "房间很热", value: "hot_room", next: "result_too_hot" },
                { text: "刚哭完/刚醒", value: "activity", next: "result_normal_warm" },
                { text: "都不是", value: "none", next: "hot_symptoms" }
            ]
        },
        {
            id: "hot_symptoms",
            question: "宝宝的状态怎么样？",
            options: [
                { text: "烦躁、哭闹", value: "fussy", next: "result_too_hot" },
                { text: "精神很好", value: "good", next: "result_normal_warm" },
                { text: "昏昏欲睡", value: "sleepy", next: "result_fever" }
            ]
        }
    ],

    // 鼻塞呼噜流程  
    stuffy_nose: [
        {
            question: "宝宝鼻塞有多久了？",
            options: [
                { text: "刚开始", value: "new", next: "stuffy_symptoms" },
                { text: "好几天了", value: "days", next: "stuffy_severity" },
                { text: "一直都有", value: "chronic", next: "result_consult_doctor" }
            ]
        },
        {
            id: "stuffy_symptoms",
            question: "除了鼻塞，还有其他症状吗？",
            options: [
                { text: "流鼻涕、打喷嚏", value: "runny", next: "result_cold" },
                { text: "发烧", value: "fever", next: "result_fever" },
                { text: "咳嗽", value: "cough", next: "result_cold" },
                { text: "只有鼻塞", value: "only_stuffy", next: "result_mild_cold" }
            ]
        },
        {
            id: "stuffy_severity",
            question: "鼻塞影响吃奶和睡觉吗？",
            options: [
                { text: "严重影响，吃不好睡不好", value: "severe", next: "result_severe_cold" },
                { text: "有一点影响", value: "mild", next: "result_cold" },
                { text: "不太影响", value: "minor", next: "result_mild_cold" }
            ]
        }
    ],

    // 抓脸抓耳流程
    scratching: [
        {
            question: "宝宝主要抓哪里？",
            options: [
                { text: "抓耳朵", value: "ear", next: "scratching_ear" },
                { text: "抓脸、抓头", value: "face", next: "scratching_skin" },
                { text: "到处抓", value: "everywhere", next: "scratching_general" }
            ]
        },
        {
            id: "scratching_ear",
            question: "宝宝还有这些表现吗？",
            options: [
                { text: "哭闹、烦躁", value: "fussy", next: "scratching_ear_pain" },
                { text: "摇头、蹭耳朵", value: "rubbing", next: "scratching_ear_pain" },
                { text: "没有特别表现", value: "none", next: "result_habit" }
            ]
        },
        {
            id: "scratching_ear_pain",
            question: "还有其他症状吗？",
            options: [
                { text: "发烧", value: "fever", next: "result_ear_infection" },
                { text: "流鼻涕", value: "runny", next: "result_cold" },
                { text: "没有", value: "none", next: "result_ear_discomfort" }
            ]
        },
        {
            id: "scratching_skin",
            question: "皮肤上有这些情况吗？",
            options: [
                { text: "发红、起疹子", value: "rash", next: "result_eczema" },
                { text: "很干燥", value: "dry", next: "result_dry_skin" },
                { text: "看起来正常", value: "normal", next: "scratching_general" }
            ]
        },
        {
            id: "scratching_general",
            question: "什么时候抓得最厉害？",
            options: [
                { text: "困的时候", value: "sleepy", next: "result_sleepy" },
                { text: "一直在抓", value: "always", next: "result_check_nails" },
                { text: "偶尔抓", value: "occasional", next: "result_habit" }
            ]
        }
    ],

    // 身体打挺流程
    arching: [
        {
            question: "宝宝什么时候打挺？",
            options: [
                { text: "吃奶时或吃完后", value: "feeding", next: "arching_feeding" },
                { text: "哭的时候", value: "crying", next: "arching_pain" },
                { text: "经常打挺", value: "often", next: "arching_check" }
            ]
        },
        {
            id: "arching_feeding",
            question: "吃奶时有这些情况吗？",
            options: [
                { text: "吐奶、呛奶", value: "spitting", next: "result_reflux" },
                { text: "吃得很痛苦的样子", value: "uncomfortable", next: "result_reflux" },
                { text: "吃完就打挺", value: "after", next: "arching_pain" }
            ]
        },
        {
            id: "arching_pain",
            question: "宝宝的肚子怎么样？",
            options: [
                { text: "鼓鼓的、硬", value: "bloated", next: "result_gas" },
                { text: "柔软正常", value: "soft", next: "arching_check" }
            ]
        },
        {
            id: "arching_check",
            question: "还有其他表现吗？",
            options: [
                { text: "蹬腿、扭动", value: "kicking", next: "result_gas" },
                { text: "哭闹不安", value: "fussy", next: "result_colic" },
                { text: "精神很好", value: "fine", next: "result_normal_behavior" }
            ]
        }
    ],

    // 要抱抱流程
    clingy: [
        {
            question: "宝宝有多粘人？",
            options: [
                { text: "一放下就哭", value: "extreme", next: "clingy_check" },
                { text: "比平时粘", value: "more", next: "clingy_reason" },
                { text: "一直都很粘", value: "always", next: "result_separation_anxiety" }
            ]
        },
        {
            id: "clingy_check",
            question: "先检查一下基本需求，宝宝是不是？",
            options: [
                { text: "该吃奶了", value: "hungry", next: "result_hunger" },
                { text: "困了想睡觉", value: "sleepy", next: "result_sleepy" },
                { text: "都不是", value: "none", next: "clingy_reason" }
            ]
        },
        {
            id: "clingy_reason",
            question: "想想看，有没有这些情况？",
            options: [
                { text: "今天很多人来访", value: "visitors", next: "result_overstimulated" },
                { text: "换了新环境", value: "new_place", next: "result_insecurity" },
                { text: "最近在学新技能", value: "development", next: "result_clingy_phase" },
                { text: "没有特殊情况", value: "none", next: "result_cuddle" }
            ]
        }
    ],

    // 其他检查
    other_check: [
        {
            id: "other_check",
            question: "让我们检查其他可能性，宝宝有以下表现吗？",
            options: [
                { text: "蹬腿、身体扭动", value: "movement", next: "result_gas" },
                { text: "揉眼睛、打哈欠", value: "sleepy", next: "result_sleepy" },
                { text: "寻找、吸吮动作", value: "hungry", next: "result_hunger" },
                { text: "都没有", value: "none", next: "comfort_final" }
            ]
        },
        {
            id: "comfort_final",
            question: "宝宝需要什么样的安抚？",
            options: [
                { text: "抱抱和摇晃", value: "cuddle", next: "result_cuddle" },
                { text: "安静的环境", value: "quiet", next: "result_overstimulated" },
                { text: "陪伴和互动", value: "interaction", next: "result_interaction" },
                { text: "不太确定", value: "unsure", next: "result_general" }
            ]
        }
    ]
};

// 结果配置
const results = {
    result_hunger: {
        need: "宝宝饥饿，需要喂养",
        suggestions: [
            { title: "按需喂养", content: "新生儿：每2-3小时喂养一次；较大婴儿：每3-4小时。母乳喂养按需进行，配方奶按奶粉说明" },
            { title: "喂养量参考", content: "0-1月：每次60-90ml；1-3月：90-120ml；3-6月：120-180ml；6月以上：180-240ml（配方奶）" },
            { title: "观察饱足信号", content: "吃饱表现：停止吸吮、松开乳头/奶瓶、身体放松、可能入睡。避免过度喂养" },
            { title: "注意事项", content: "喂养后竖抱拍嗝15-20分钟，防止吐奶。如体重增长不佳需咨询儿科医生" }
        ],
        comfort: "及时识别宝宝饥饿信号说明你很细心！按需喂养是WHO推荐的最佳方式。每个宝宝的食量和间隔时间都不同，观察宝宝的体重增长曲线比单次食量更重要。💪"
    },
    result_growth_spurt: {
        need: "宝宝处于生长突增期（猛长期）",
        suggestions: [
            { title: "识别猛长期", content: "常见时期：7-10天、2-3周、4-6周、3个月、6个月。持续2-7天，表现为频繁要奶、夜醒增加" },
            { title: "应对方法", content: "完全按需喂养，不限制次数和时间。母乳妈妈增加喂奶频率可促进泌乳，满足需求" },
            { title: "母乳妈妈", content: "保证休息和营养摄入，多喝汤水。频繁吸吮2-3天后奶量会增加，不要急于添加配方奶" },
            { title: "何时就医", content: "如持续1周以上、体重不增或下降、精神萎靡，需儿科评估" }
        ],
        comfort: "猛长期是婴儿发育的正常阶段！虽然频繁喂养很累，但这正是宝宝快速生长的证明。AAP（美国儿科学会）建议坚持按需喂养，2-3天后会恢复正常节奏。你做得很棒！🌟"
    },
    result_sleepy: {
        need: "宝宝出现困倦信号，需要入睡",
        suggestions: [
            { title: "清醒时间参考", content: "0-6周：45-60分钟；2-3月：60-90分钟；4-5月：90-120分钟；6月以上：2-3小时。超过易过度疲劳" },
            { title: "安全睡眠环境", content: "仰卧位睡眠（AAP强烈推荐）；硬质床垫；不用枕头、毛绒玩具；室温18-22℃；避免过热" },
            { title: "入睡安抚方法", content: "4月内可用襁褓（手臂包裹）；轻拍节奏60次/分；白噪音50-60分贝；适度摇晃（避免剧烈摇晃）" },
            { title: "建立睡眠常规", content: "固定睡前程序：洗澡→按摩→喂奶→关灯→哄睡。帮助宝宝建立睡眠关联" }
        ],
        comfort: "及时识别困倦信号很重要！过度疲劳会导致更难入睡。AAP建议在宝宝昏昏欲睡但未完全睡着时放下，培养自主入睡能力。每个宝宝睡眠需求不同，观察宝宝的规律最重要。😴"
    },
    result_overtired: {
        need: "宝宝过度疲劳了，需要特别的安抚",
        suggestions: [
            { title: "深度安抚", content: "用襁褓包裹、持续摇晃、轻声安抚" },
            { title: "减少刺激", content: "立即转移到安静、昏暗的房间" },
            { title: "皮肤接触", content: "肌肤接触能有效安抚过度疲劳的宝宝" },
            { title: "下次提前", content: "记住困倦信号，下次提前哄睡" }
        ],
        comfort: "过度疲劳确实让宝宝更难入睡，但这不是你的错！每个父母都经历过这个。慢慢你会更准确地掌握宝宝的睡眠节奏。现在先深呼吸，耐心安抚宝宝。💖"
    },
    result_gas: {
        need: "宝宝肠胀气（婴儿肠绞痛可能）",
        suggestions: [
            { title: "排气手法（循证有效）", content: "顺时针按摩腹部5-10分钟；'I Love You'按摩法；蹬自行车运动每侧10次；飞机抱（趴在前臂上）" },
            { title: "喂养调整", content: "母乳：妈妈避免牛奶、豆类、花椰菜等易产气食物；配方奶：确保奶嘴孔大小合适，避免吸入空气；每次喂奶后拍嗝" },
            { title: "安抚技巧（5S法）", content: "襁褓包裹、侧卧或俯卧（有人看护）、嘘声、轻摇、吮吸（安抚奶嘴）。来自儿科专家Harvey Karp" },
            { title: "何时就医", content: "持续哭闹>3小时、呕吐、血便、发热、腹部僵硬或膨隆、体重不增，需立即就医排除肠套叠等急症" }
        ],
        comfort: "婴儿肠绞痛影响10-40%的婴儿，通常在2周-4月龄，4-5月后自然缓解。这不是你的错！目前医学认为与肠道菌群、神经发育有关。你的耐心陪伴是最好的治疗。💙"
    },
    result_reflux: {
        need: "胃食管反流（GER）或反流病（GERD）",
        suggestions: [
            { title: "体位管理（关键）", content: "喂奶后竖抱20-30分钟；睡觉仍需仰卧（侧卧/俯卧增加SIDS风险）；可抬高床头15-30度（垫床垫下方，非枕头）" },
            { title: "喂养调整", content: "少量多餐：缩短间隔、减少单次量；母乳继续坚持；配方奶可尝试防吐奶配方；避免喂养后立即玩耍" },
            { title: "区分生理性与病理性", content: "生理性：吐奶但生长正常、精神好；病理性（GERD）：频繁吐奶、体重不增、拒奶、哭闹、呼吸问题" },
            { title: "何时就医", content: "喷射性呕吐、吐血/咖啡色物、体重下降、呼吸暂停、拒食、严重烦躁。医生可能建议药物（质子泵抑制剂）或检查" }
        ],
        comfort: "50-70%婴儿有生理性反流，多在4-6月后改善，12-18月基本消失。这是因为贲门括约肌未发育成熟。只要生长发育正常就无需过度担心。如影响生活质量，及时就医评估。💚"
    },
    result_diaper: {
        need: "尿布需要更换",
        suggestions: [
            { title: "更换频率", content: "新生儿：每2-3小时或每次大便后；较大婴儿：每3-4小时。夜间若无不适可适当延长" },
            { title: "清洁方法", content: "女宝：从前向后擦拭，防止尿路感染；男宝：清洁褶皱处。用温水或无酒精湿巾；每天至少1次温水清洗" },
            { title: "预防尿布疹", content: "每次换尿布后涂护臀霜（氧化锌或凡士林）；保持臀部干燥；适当进行'空气浴'；选择透气性好的尿布" },
            { title: "何时就医", content: "尿布疹严重（渗液、破溃）；皮疹持续3天不好转；出现真菌感染迹象（鲜红色、边界清晰）需用抗真菌药膏" }
        ],
        comfort: "保持尿布区域清洁干燥是预防问题的关键！美国皮肤病学会建议每次换尿布都使用护臀霜作为保护屏障。你做得很好！✨"
    },
    result_diaper_rash: {
        need: "尿布疹（尿布皮炎）",
        suggestions: [
            { title: "分级护理", content: "轻度（发红）：勤换尿布+护臀霜；中度（丘疹）：氧化锌厚涂+空气浴；重度（糜烂/破溃）：就医，可能需处方药" },
            { title: "清洁原则", content: "温水冲洗最佳，避免擦拭摩擦；清洁后彻底晾干或轻拍干；避免含酒精、香料的湿巾" },
            { title: "空气疗法", content: "每天2-3次，每次10-15分钟光屁股；趴在防水垫上；室温适宜（24-26℃）" },
            { title: "识别真菌感染", content: "鲜红色、边界清晰、周围有卫星皮疹。需用抗真菌药膏（如咪康唑），非激素药膏" }
        ],
        comfort: "50-65%婴儿会出现尿布疹，这不是护理不当！AAP指出主要原因是潮湿环境+摩擦+排泄物刺激。按正确方法护理，通常3-5天即可好转。🌸"
    },
    result_too_hot: {
        need: "体温过高/环境过热",
        suggestions: [
            { title: "紧急降温", content: "移至凉爽处；脱去多余衣物；温水（32-34℃）擦浴或洗澡。禁用冰水或酒精擦拭" },
            { title: "警惕中暑", content: "捂热综合征表现：高热（>39℃）、出汗减少或不出汗、皮肤潮红干热、精神萎靡。3月内婴儿高危，立即就医" },
            { title: "穿衣法则", content: "室温22℃以上：与成人同样厚度；新生儿可多一薄层。手脚温度不可靠，触摸颈背部评估" },
            { title: "睡眠安全", content: "避免盖厚被子；使用睡袋代替被子；室温18-22℃；不穿帽子睡觉（易过热）" }
        ],
        comfort: "中国每年因'捂'导致的婴儿意外不少见。AAP明确指出过热是SIDS危险因素。宁可稍凉也不要过热，婴儿新陈代谢旺盛比成人怕热。你的警觉性很好！☀️"
    },
    result_too_cold: {
        need: "体温偏低/保暖不足",
        suggestions: [
            { title: "判断标准", content: "颈后、背部温凉（非手脚）；腋温<36.5℃为低体温。新生儿正常腋温36.5-37.5℃" },
            { title: "安全保暖", content: "增加衣物一层；肌肤接触（袋鼠式护理）；室温提升至22-24℃；使用睡袋代替散开的被子" },
            { title: "新生儿特别注意", content: "体温调节能力差，需密切监测；洗澡后快速擦干穿衣；避免长时间暴露" },
            { title: "低体温危险", content: "腋温<36℃需就医；表现：皮肤凉、苍白或青紫、活动减少、喂养困难。早产儿更易发生" }
        ],
        comfort: "手脚偏凉属正常，因末梢循环尚未完善。触摸颈后背部最准确。新生儿体温调节中枢未成熟，适度保暖很重要，但也要避免过度。你的观察很仔细！❄️"
    },
    result_overstimulated: {
        need: "过度刺激（感觉超载）",
        suggestions: [
            { title: "识别信号", content: "移开视线、打哈欠、烦躁、背部弓起、握拳。3月内婴儿尤其容易过度刺激" },
            { title: "立即干预", content: "转移至安静暗光房间；减少声音、光线、触摸；襁褓包裹增加安全感；白噪音（60分贝以下）" },
            { title: "预防措施", content: "限制访客时长（15-20分钟）；避免嘈杂环境；观察清醒时间窗口；建立可预测的作息" },
            { title: "高需求宝宝", content: "部分宝宝神经系统更敏感，需更多安静时间。这是气质特点，非护理问题" }
        ],
        comfort: "婴儿的神经系统尚未成熟，处理感觉信息能力有限。识别过度刺激信号并及时干预，能有效减少哭闹。你正在学会'读懂'宝宝，这很棒！🌙"
    },
    result_clothes: {
        need: "衣物不适/皮肤刺激",
        suggestions: [
            { title: "衣物检查", content: "剪掉所有标签；检查接缝、扣子、拉链是否硌皮肤；翻找隐藏的线头、发丝（可勒伤手指脚趾）" },
            { title: "材质选择", content: "纯棉A类婴儿用品（GB31701-2015标准）；避免羊毛、化纤；新衣先洗再穿（去除甲醛等化学残留）" },
            { title: "尺寸合适", content: "稍宽松但不过大；领口、袖口、裤腰不能太紧；检查袜口、连体衣脚部不勒" },
            { title: "特殊情况", content: "反复抓挠某处：检查是否有异物；皮肤发红：可能过敏，更换材质" }
        ],
        comfort: "婴儿皮肤厚度仅成人1/3，极易受刺激。你能注意到这些细节很棒！'线头勒伤综合征'虽少见但有案例，检查手指脚趾间隙很重要。👕"
    },
    result_cuddle: {
        need: "需要身体接触和情感联结",
        suggestions: [
            { title: "肌肤接触的科学益处", content: "稳定心率和呼吸；调节体温和血糖；降低压力激素（皮质醇）；促进催产素分泌；提高母乳喂养成功率" },
            { title: "有效安抚技巧", content: "抱起贴胸口听心跳；轻摇（60次/分节奏）；边走边摇效果更好；温柔说话或哼唱；眼神交流" },
            { title: "回应性养育", content: "1岁内：及时回应不会'宠坏'，反而培养安全型依恋；研究证明早期回应的婴儿2岁后更独立、哭闹更少" },
            { title: "父母自我关怀", content: "长时间抱累了正常，可使用背带；与伴侣/家人轮换；宝宝睡后照顾好自己" }
        ],
        comfort: "依恋理论创始人Bowlby指出：婴儿对亲密接触的需求如同饥饿一样真实。WHO推荐的'回应性养育'强调及时回应。你的拥抱正在塑造宝宝一生的安全感。🤱"
    },
    result_interaction: {
        need: "社交互动需求（清醒玩耍时间）",
        suggestions: [
            { title: "月龄适宜互动", content: "0-3月：面对面说话、眼神交流、黑白卡片；3-6月：做鬼脸、唱歌、拿玩具逗引；6月+：躲猫猫、拍手游戏、模仿发音" },
            { title: "语言输入", content: "每天至少30分钟'有质量对话'；描述正在做的事；回应宝宝的咿呀声；使用'父母语'（高音调、夸张语调）" },
            { title: "识别互动信号", content: "想玩：眼睛明亮、微笑、发声、活动四肢；玩累了：移开视线、烦躁、打哈欠。及时停止避免过度刺激" },
            { title: "电子屏幕", content: "AAP建议18月以下避免屏幕时间（视频通话除外）。面对面互动无法替代" }
        ],
        comfort: "研究显示：早期互动质量直接影响语言和认知发展。每天的对话、歌唱、游戏都在塑造大脑连接。你的关注和回应是最好的早教！😊"
    },
    result_general: {
        need: "需要系统评估和耐心安抚",
        suggestions: [
            { title: "逐项排查清单", content: "①饥饿（距上次喂奶时间）②尿布③困倦（清醒时长）④温度⑤肠胀气⑥过度刺激⑦需要抱抱⑧身体不适（发热、疼痛）" },
            { title: "综合安抚技巧（5S法）", content: "Swaddling襁褓、Side侧卧（监护下）、Shushing嘘声、Swinging摇晃、Sucking吮吸。Dr. Harvey Karp的经典方法" },
            { title: "父母情绪管理", content: "持续哭声触发本能焦虑属正常；感到崩溃时：将宝宝安全放下，离开2-3分钟深呼吸；绝不摇晃宝宝（防摇晃综合征可致脑损伤）" },
            { title: "何时寻求帮助", content: "哭闹>2小时无法安抚→电话咨询儿科；伴随异常症状→就医；父母情绪失控→求助家人或心理咨询" }
        ],
        comfort: "PURPLE哭闹期（2周-3月达高峰）：Peak高峰、Unexpected无预警、Resists安抚难、Pain-like似疼痛、Long持续、Evening傍晚多发。这是发育正常现象！你已经很努力，记得照顾好自己才能更好照顾宝宝。💪"
    },
    
    // 新增：针对特定问题流程的结果
    result_cold: {
        need: "上呼吸道感染（普通感冒）可能",
        suggestions: [
            { title: "识别与观察", content: "普通感冒：鼻塞、流涕、轻咳、低热（<38.5℃）、精神尚可。流感：高热（>38.5℃）、全身症状重、精神差。6月内避免用药" },
            { title: "居家护理", content: "充足休息；按需喂养（少量多次）；保持空气湿润（湿度50-60%）；鼻塞处理：生理盐水滴鼻+吸鼻器；抬高床头15-30度" },
            { title: "退热处理", content: "3月内发热必须就医；3月以上：<38.5℃物理降温（温水擦浴）；>38.5℃：对乙酰氨基酚（3月+）或布洛芬（6月+），按体重给药" },
            { title: "立即就医指征", content: "3月内任何发热；呼吸困难/急促；拒食超8小时；脱水迹象（尿少、囟门凹陷、哭无泪）；持续高热3天；精神萎靡" }
        ],
        comfort: "婴儿每年平均感冒6-8次，是免疫系统发育过程。AAP指出6岁以下不推荐感冒药（无效且有风险）。正确护理+耐心观察，多数7-10天自愈。💙"
    },
    
    result_ear_infection: {
        need: "中耳炎（急性）可能",
        suggestions: [
            { title: "识别症状", content: "抓挠/拉扯耳朵；发热；哭闹增加（尤其卧位时）；耳部流脓；听力下降；感冒后出现。6-24月高发期" },
            { title: "必须就医", content: "需儿科或耳鼻喉科诊断（检查鼓膜）；医生判断是否需抗生素（阿莫西林为首选）；不要自行用药" },
            { title: "居家缓解", content: "竖抱或抬高床头（减轻耳压）；疼痛可用对乙酰氨基酚/布洛芬（遵医嘱）；温敷外耳（非耳内）；继续母乳喂养" },
            { title: "预防措施", content: "避免仰卧喂奶（易反流至中耳）；远离二手烟；母乳喂养至少6月；及时治疗感冒；按时接种疫苗（肺炎/流感）" }
        ],
        comfort: "75%婴儿3岁前至少1次中耳炎，因咽鼓管短平易感染。及时就医规范治疗很重要，可避免听力损害。医生会根据严重程度决定是否用抗生素。👂"
    },
    
    result_eczema: {
        need: "婴儿湿疹（特应性皮炎）",
        suggestions: [
            { title: "识别特点", content: "好发部位：面颊、额头、头皮、肘窝、膝窝；表现：红斑、丘疹、渗液、结痂、皮肤干燥；多在2-6月出现" },
            { title: "基础护理（关键）", content: "每日2次保湿（厚涂无香料润肤霜）；温水短时洗澡（5-10分钟），洗后3分钟内保湿；穿纯棉宽松衣物；避免过热出汗" },
            { title: "分级治疗", content: "轻度：保湿即可；中度：弱效激素药膏（遵医嘱）；重度：就医，可能需中强效激素或免疫调节剂。不要恐惧激素，短期正确使用安全有效" },
            { title: "寻找诱因", content: "母乳妈妈排查日记（牛奶、鸡蛋、海鲜）；环境：尘螨、宠物毛发；避免频繁更换配方奶；不盲目忌口，需医生指导" }
        ],
        comfort: "10-20%婴儿患湿疹，与遗传和皮肤屏障功能有关，非护理不当。AAP和中国指南均强调：保湿是基础，激素药膏不可怕。多数5岁后缓解。🌸"
    },
    
    result_colic: {
        need: "婴儿肠绞痛（Infantile Colic）",
        suggestions: [
            { title: "诊断标准（罗马IV标准）", content: "健康婴儿无明显原因哭闹；每天>3小时；每周>3天；持续>3周。典型：下午/傍晚发作、面部潮红、握拳、蜷腿" },
            { title: "缓解方法（循证）", content: "5S安抚法；飞机抱（腹部压力）；温暖腹部；白噪音；外出散步（环境改变）；更换抱人（父母轮换）" },
            { title: "喂养调整", content: "母乳：妈妈尝试避免牛奶2周观察；配方奶：确保奶嘴孔大小合适；喂奶后充分拍嗝；考虑防胀气奶瓶；部分益生菌（罗伊氏乳杆菌）有效" },
            { title: "重要提醒", content: "3-4月后自然缓解；这不是疾病，是发育现象；父母照顾好自己情绪；感觉崩溃时安全放下宝宝，休息片刻；绝不摇晃" }
        ],
        comfort: "肠绞痛影响10-40%婴儿，目前机制未明（可能与肠道菌群、神经发育有关）。这不是你的错！没有'根治'方法，但会自愈。你的坚持和爱已经足够。💜"
    },
    
    result_separation_anxiety: {
        need: "分离焦虑（发育正常阶段）",
        suggestions: [
            { title: "理解分离焦虑", content: "6-8月开始，8-15月达高峰；标志：客体永久性发展（知道东西离开视线仍存在）；表现：妈妈离开就哭、只要特定人抱、怕生" },
            { title: "正确应对", content: "短暂分离：说'妈妈去XX，马上回来'，不要偷偷溜走；回来时给予拥抱和肯定；建立分离仪式（如挥手再见）；外出时留下熟悉物品" },
            { title: "日常培养", content: "建立安全依恋基础（及时回应需求）；逐步练习短暂分离（先5分钟→10分钟）；固定照料者（不频繁更换）；多与他人互动（逐渐扩大社交圈）" },
            { title: "避免错误", content: "不要强行分离或嘲笑宝宝'胆小'；不要因心软取消外出（适度分离必要）；不要在宝宝哭闹时离开（等平静后）" }
        ],
        comfort: "分离焦虑是认知发展的里程碑！说明宝宝与你建立了安全依恋。耶鲁儿童研究中心指出：这是暂时的，多数2-3岁后缓解。你的耐心陪伴正在帮助宝宝建立安全感。💕"
    },
    
    result_teething: {
        need: "出牙期不适",
        suggestions: [
            { title: "出牙时间与顺序", content: "平均6-10月开始（4-12月都正常）；顺序：下切牙→上切牙→侧切牙→第一磨牙→犬牙→第二磨牙；2.5-3岁出齐20颗" },
            { title: "典型症状", content: "流口水增多；咬硬物；牙龈红肿；轻度烦躁；睡眠稍差。注意：出牙不引起发热、腹泻、严重哭闹（有这些症状需排查其他原因）" },
            { title: "缓解方法", content: "冷藏（非冷冻）牙胶或湿毛巾咬；硅胶牙刷按摩牙龈；冷藏水果（6月+，需防噎）；疼痛明显：对乙酰氨基酚（遵医嘱）。避免牙胶项链（窒息风险）" },
            { title: "口腔护理", content: "第一颗牙萌出即开始刷牙；每天2次，用米粒大小含氟牙膏（美国AAP/中国指南推荐）；3岁前家长帮助刷；定期儿科检查" }
        ],
        comfort: "出牙是生理过程，不适程度因人而异。多数婴儿症状轻微，几天后缓解。AAP明确：出牙不会引起高热和严重症状。帮助宝宝度过每个小里程碑，你很棒！🦷"
    },
    
    result_overtired: {
        need: "过度疲劳（错过睡眠窗口）",
        suggestions: [
            { title: "理解过度疲劳", content: "超过月龄适宜清醒时长→皮质醇升高→更难入睡。表现：哭闹、烦躁、拒绝安抚、入睡困难、频繁夜醒" },
            { title: "紧急安抚", content: "降低刺激：暗室、安静；强化安抚：襁褓+摇晃+嘘声+吮吸；肌肤接触；可能需更长时间入睡，保持耐心" },
            { title: "预防为主", content: "掌握困倦信号：揉眼、打哈欠、移开视线；遵循清醒时间：0-6周45-60分钟、2-3月60-90分钟、4-5月90-120分钟" },
            { title: "建立睡眠规律", content: "固定睡眠程序；在困倦但未睡着时放下；避免过度刺激活动；记录睡眠日志找规律" }
        ],
        comfort: "过度疲劳很常见，尤其有访客或外出时。这不是你的错！识别宝宝困倦信号需要时间学习。每次调整都让你更了解宝宝。💤"
    }
};

// DOM 元素
const screens = {
    initial: document.getElementById('initial-screen'),
    question: document.getElementById('question-screen'),
    result: document.getElementById('result-screen'),
    growth: document.getElementById('growth-screen')
};

const elements = {
    mainOptions: document.querySelectorAll('.option-card'),
    progressFill: document.getElementById('progress-fill'),
    currentQuestionNum: document.getElementById('current-question'),
    questionText: document.getElementById('question-text'),
    optionsContainer: document.getElementById('options-container'),
    backBtn: document.getElementById('back-btn'),
    babyNeed: document.getElementById('baby-need'),
    suggestions: document.getElementById('suggestions'),
    comfortText: document.getElementById('comfort-text'),
    restartBtn: document.getElementById('restart-btn'),
    // 生长发育相关
    growthCheckLink: document.getElementById('growth-check-link'),
    growthForm: document.getElementById('growth-form'),
    growthBackBtn: document.getElementById('growth-back-btn'),
    growthResult: document.getElementById('growth-result'),
    growthContent: document.getElementById('growth-content'),
    growthRestartBtn: document.getElementById('growth-restart-btn'),
    growthHomeBtn: document.getElementById('growth-home-btn')
};

// 初始化
function init() {
    // 主选项卡片点击
    elements.mainOptions.forEach(card => {
        card.addEventListener('click', () => {
            const type = card.dataset.type;
            startAnalysisFromCard(type);
        });
    });
    
    elements.backBtn.addEventListener('click', goBack);
    elements.restartBtn.addEventListener('click', restart);
    
    // 生长发育
    elements.growthCheckLink.addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('growth');
    });
    elements.growthForm.addEventListener('submit', handleGrowthCheck);
    elements.growthBackBtn.addEventListener('click', () => showScreen('initial'));
    elements.growthRestartBtn.addEventListener('click', () => {
        document.getElementById('growth-form').style.display = 'block';
        elements.growthResult.style.display = 'none';
        elements.growthForm.reset();
    });
    elements.growthHomeBtn.addEventListener('click', () => showScreen('initial'));
}

// 从卡片开始分析
function startAnalysisFromCard(type) {
    state.answers = [];
    state.currentQuestion = 0;
    
    // 根据选择的类型确定问题流程
    let flow;
    let initialStatus = '';
    
    switch(type) {
        case 'crying':
            initialStatus = '宝宝一直在哭';
            flow = questionFlows.crying;
            break;
        case 'rubbing-eyes':
            initialStatus = '宝宝揉眼睛';
            flow = questionFlows.sleepy;
            break;
        case 'eating-hands':
            initialStatus = '宝宝吃手指';
            flow = questionFlows.hunger;
            break;
        case 'kicking':
            initialStatus = '宝宝蹬腿扭动';
            flow = questionFlows.kicking;
            break;
        case 'spitting-up':
            initialStatus = '宝宝吐奶了';
            flow = questionFlows.spitting;
            break;
        case 'refusing-milk':
            initialStatus = '宝宝不肯吃奶';
            flow = questionFlows.refusing_milk;
            break;
        case 'hot-sweaty':
            initialStatus = '宝宝出汗发热';
            flow = questionFlows.hot_sweaty;
            break;
        case 'stuffy-nose':
            initialStatus = '宝宝鼻塞呼噜';
            flow = questionFlows.stuffy_nose;
            break;
        case 'scratching':
            initialStatus = '宝宝抓脸抓耳';
            flow = questionFlows.scratching;
            break;
        case 'arching-back':
            initialStatus = '宝宝身体打挺';
            flow = questionFlows.arching;
            break;
        case 'clingy':
            initialStatus = '宝宝要抱抱';
            flow = questionFlows.clingy;
            break;
        case 'other':
            initialStatus = '其他情况';
            flow = questionFlows.other_check;
            break;
        default:
            initialStatus = '宝宝状态异常';
            flow = questionFlows.other_check;
    }
    
    state.initialStatus = initialStatus;
    showQuestion(flow);
}


// 显示问题
function showQuestion(flow, questionId = null) {
    let question;
    
    if (questionId) {
        question = flow.find(q => q.id === questionId);
    } else {
        question = flow[0];
    }
    
    if (!question) {
        question = flow[0];
    }
    
    // 保存当前流程
    state.currentFlow = flow;
    state.currentQuestionData = question;
    
    // 更新进度
    const progress = ((state.answers.length + 1) / state.totalQuestions) * 100;
    elements.progressFill.style.width = `${Math.min(progress, 100)}%`;
    elements.currentQuestionNum.textContent = state.answers.length + 1;
    
    // 显示问题
    elements.questionText.textContent = question.question;
    
    // 显示选项
    elements.optionsContainer.innerHTML = '';
    question.options.forEach((option, index) => {
        const optionElement = document.createElement('div');
        optionElement.className = 'option';
        optionElement.textContent = option.text;
        optionElement.addEventListener('click', () => selectOption(option, index));
        elements.optionsContainer.appendChild(optionElement);
    });
    
    // 显示问答界面
    showScreen('question');
    
    // 控制返回按钮
    elements.backBtn.style.display = state.answers.length > 0 ? 'block' : 'none';
}

// 选择选项
function selectOption(option, index) {
    // 视觉反馈
    const options = document.querySelectorAll('.option');
    options.forEach(opt => opt.classList.remove('selected'));
    options[index].classList.add('selected');
    
    // 延迟跳转，让用户看到选择效果
    setTimeout(() => {
        // 保存答案
        state.answers.push({
            question: state.currentQuestionData.question,
            answer: option.text,
            value: option.value
        });
        
        // 判断下一步
        if (option.next && option.next.startsWith('result_')) {
            // 显示结果
            showResult(option.next);
        } else if (option.next) {
            // 继续问题
            showQuestion(state.currentFlow, option.next);
        } else {
            // 默认结果
            showResult('result_general');
        }
    }, 300);
}

// 返回上一步
function goBack() {
    if (state.answers.length > 0) {
        state.answers.pop();
        
        // 重新开始流程
        const flow = determineInitialFlow(state.initialStatus);
        
        if (state.answers.length === 0) {
            showQuestion(flow);
        } else {
            // 重放答案路径
            replayAnswers(flow);
        }
    }
}

// 重放答案路径
function replayAnswers(flow) {
    let currentFlow = flow;
    let questionId = null;
    
    state.answers.forEach((answer, index) => {
        const question = questionId 
            ? currentFlow.find(q => q.id === questionId)
            : currentFlow[0];
        
        const option = question.options.find(opt => opt.text === answer.answer);
        if (option && option.next && !option.next.startsWith('result_')) {
            questionId = option.next;
        }
    });
    
    showQuestion(currentFlow, questionId);
}

// 显示结果
function showResult(resultId) {
    const result = results[resultId] || results.result_general;
    
    // 填充结果
    elements.babyNeed.textContent = result.need;
    
    // 填充建议
    elements.suggestions.innerHTML = '';
    result.suggestions.forEach(suggestion => {
        const suggestionElement = document.createElement('div');
        suggestionElement.className = 'suggestion-item';
        suggestionElement.innerHTML = `
            <strong>${suggestion.title}</strong>
            ${suggestion.content}
        `;
        elements.suggestions.appendChild(suggestionElement);
    });
    
    // 填充安抚文字
    elements.comfortText.textContent = result.comfort;
    
    // 显示结果界面
    showScreen('result');
}

// 重新开始
function restart() {
    state.currentQuestion = 0;
    state.answers = [];
    state.initialStatus = '';
    showScreen('initial');
}

// 切换界面
function showScreen(screenName) {
    Object.values(screens).forEach(screen => {
        screen.classList.remove('active');
    });
    screens[screenName].classList.add('active');
    
    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============ WHO生长发育标准 ============

// WHO生长标准数据（简化版，基于WHO标准百分位数）
const whoStandards = {
    boy: {
        // 体重标准 (kg) - 格式: 月龄: [P3, P15, P50, P85, P97]
        weight: {
            0: [2.5, 2.9, 3.3, 3.9, 4.4],
            1: [3.4, 3.9, 4.5, 5.1, 5.8],
            2: [4.3, 4.9, 5.6, 6.3, 7.1],
            3: [5.0, 5.7, 6.4, 7.2, 8.0],
            6: [6.4, 7.3, 7.9, 8.8, 9.8],
            9: [7.1, 8.0, 8.9, 9.9, 10.9],
            12: [7.7, 8.6, 9.6, 10.8, 11.8],
            18: [8.8, 9.8, 10.9, 12.2, 13.5],
            24: [9.7, 10.8, 12.2, 13.6, 15.3],
            36: [11.3, 12.7, 14.3, 16.2, 18.3],
            48: [12.7, 14.4, 16.3, 18.8, 21.6],
            60: [14.1, 16.0, 18.3, 21.3, 24.9]
        },
        // 身高标准 (cm)
        height: {
            0: [46.1, 48.0, 49.9, 51.8, 53.7],
            1: [50.8, 52.8, 54.7, 56.7, 58.6],
            2: [54.4, 56.4, 58.4, 60.4, 62.4],
            3: [57.3, 59.4, 61.4, 63.5, 65.5],
            6: [63.3, 65.5, 67.6, 69.8, 71.9],
            9: [67.7, 70.1, 72.0, 74.2, 76.5],
            12: [71.0, 73.4, 75.7, 78.1, 80.5],
            18: [76.9, 79.6, 82.3, 85.0, 87.7],
            24: [81.7, 84.8, 87.8, 90.9, 93.9],
            36: [88.7, 92.4, 96.1, 99.8, 103.5],
            48: [94.9, 99.1, 103.3, 107.5, 111.7],
            60: [100.7, 105.3, 109.9, 114.5, 119.1]
        }
    },
    girl: {
        weight: {
            0: [2.4, 2.8, 3.2, 3.7, 4.2],
            1: [3.2, 3.6, 4.2, 4.8, 5.5],
            2: [3.9, 4.5, 5.1, 5.8, 6.6],
            3: [4.5, 5.2, 5.8, 6.6, 7.5],
            6: [5.7, 6.5, 7.3, 8.2, 9.3],
            9: [6.4, 7.3, 8.2, 9.3, 10.5],
            12: [7.0, 7.9, 8.9, 10.1, 11.3],
            18: [8.1, 9.1, 10.2, 11.6, 13.2],
            24: [9.0, 10.2, 11.5, 13.0, 14.8],
            36: [10.8, 12.2, 13.9, 15.8, 18.1],
            48: [12.3, 13.9, 15.9, 18.5, 21.5],
            60: [13.7, 15.8, 18.2, 21.2, 24.9]
        },
        height: {
            0: [45.4, 47.3, 49.1, 51.0, 52.9],
            1: [49.8, 51.7, 53.7, 55.6, 57.6],
            2: [53.0, 55.0, 57.1, 59.1, 61.1],
            3: [55.6, 57.7, 59.8, 61.9, 64.0],
            6: [61.2, 63.5, 65.7, 68.0, 70.3],
            9: [65.3, 67.7, 70.1, 72.6, 75.0],
            12: [68.9, 71.4, 74.0, 76.6, 79.2],
            18: [74.9, 77.8, 80.7, 83.6, 86.5],
            24: [80.0, 83.2, 86.4, 89.6, 92.9],
            36: [87.4, 91.1, 95.1, 99.0, 102.7],
            48: [93.9, 98.1, 102.7, 107.2, 111.3],
            60: [99.9, 104.7, 109.4, 114.2, 118.9]
        }
    }
};

// 获取最接近的月龄数据
function getClosestAgeData(ageMonths) {
    const availableAges = [0, 1, 2, 3, 6, 9, 12, 18, 24, 36, 48, 60];
    return availableAges.reduce((prev, curr) => {
        return Math.abs(curr - ageMonths) < Math.abs(prev - ageMonths) ? curr : prev;
    });
}

// 计算百分位
function calculatePercentile(value, standards) {
    if (value < standards[0]) return { percentile: 'P<3', status: 'concern', percentage: 1 };
    if (value < standards[1]) return { percentile: 'P3-P15', status: 'caution', percentage: 10 };
    if (value < standards[2]) return { percentile: 'P15-P50', status: 'normal', percentage: 35 };
    if (value < standards[3]) return { percentile: 'P50-P85', status: 'normal', percentage: 65 };
    if (value < standards[4]) return { percentile: 'P85-P97', status: 'normal', percentage: 90 };
    return { percentile: 'P>97', status: 'caution', percentage: 99 };
}

// 处理生长发育检查
function handleGrowthCheck(e) {
    e.preventDefault();
    
    const gender = document.getElementById('baby-gender').value;
    const ageMonths = parseInt(document.getElementById('baby-age-months').value);
    const weight = parseFloat(document.getElementById('baby-weight').value);
    const height = parseFloat(document.getElementById('baby-height').value);
    
    // 验证输入
    if (!gender || isNaN(ageMonths) || isNaN(weight) || isNaN(height)) {
        alert('请填写所有必填项');
        return;
    }
    
    if (ageMonths > 60) {
        alert('目前仅支持0-60个月（5岁）的宝宝');
        return;
    }
    
    // 获取标准数据
    const closestAge = getClosestAgeData(ageMonths);
    const standards = whoStandards[gender];
    
    const weightStandards = standards.weight[closestAge];
    const heightStandards = standards.height[closestAge];
    
    // 计算百分位
    const weightResult = calculatePercentile(weight, weightStandards);
    const heightResult = calculatePercentile(height, heightStandards);
    
    // 生成建议
    const advice = generateGrowthAdvice(weightResult.status, heightResult.status, ageMonths);
    
    // 显示结果
    displayGrowthResult({
        gender: gender === 'boy' ? '男宝' : '女宝',
        ageMonths,
        weight,
        height,
        weightResult,
        heightResult,
        advice
    });
}

// 生成建议
function generateGrowthAdvice(weightStatus, heightStatus, ageMonths) {
    const advice = [];
    
    if (weightStatus === 'concern' || heightStatus === 'concern') {
        advice.push('建议咨询儿科医生，进行专业评估');
        advice.push('定期监测生长发育指标');
        advice.push('确保营养摄入充足均衡');
    } else if (weightStatus === 'caution' || heightStatus === 'caution') {
        advice.push('生长发育基本正常，建议持续关注');
        advice.push('保持均衡饮食和充足睡眠');
        advice.push('定期体检，记录生长曲线');
    } else {
        advice.push('生长发育良好，继续保持！');
        advice.push('维持当前的喂养和护理方式');
        advice.push('定期进行健康检查');
    }
    
    if (ageMonths < 6) {
        advice.push('建议纯母乳喂养至6个月');
    } else if (ageMonths < 12) {
        advice.push('继续母乳喂养，合理添加辅食');
    } else {
        advice.push('保证营养多样化，培养良好饮食习惯');
    }
    
    return advice;
}

// 显示生长发育结果
function displayGrowthResult(data) {
    const statusText = {
        normal: '正常范围',
        caution: '需要关注',
        concern: '建议就医'
    };
    
    const statusColor = {
        normal: 'normal',
        caution: 'caution',
        concern: 'concern'
    };
    
    elements.growthContent.innerHTML = `
        <div class="growth-metric">
            <h4>体重分析</h4>
            <div class="growth-metric-value ${statusColor[data.weightResult.status]}">
                ${data.weight} kg
            </div>
            <div class="growth-bar">
                <div class="growth-bar-fill ${statusColor[data.weightResult.status]}" 
                     style="width: ${data.weightResult.percentage}%"></div>
            </div>
            <p class="growth-explanation">
                百分位: ${data.weightResult.percentile} - ${statusText[data.weightResult.status]}
            </p>
        </div>
        
        <div class="growth-metric">
            <h4>身高/身长分析</h4>
            <div class="growth-metric-value ${statusColor[data.heightResult.status]}">
                ${data.height} cm
            </div>
            <div class="growth-bar">
                <div class="growth-bar-fill ${statusColor[data.heightResult.status]}" 
                     style="width: ${data.heightResult.percentage}%"></div>
            </div>
            <p class="growth-explanation">
                百分位: ${data.heightResult.percentile} - ${statusText[data.heightResult.status]}
            </p>
        </div>
        
        <div class="growth-advice">
            <h4>💡 专业建议</h4>
            <ul>
                ${data.advice.map(item => `<li>${item}</li>`).join('')}
            </ul>
        </div>
        
        <div style="margin-top: 20px; padding: 15px; background: #FFF5F7; border-radius: 8px; font-size: 0.9rem; color: #666;">
            <strong>说明：</strong>WHO儿童生长标准基于全球健康儿童数据制定。
            P50表示中位数，P3-P97涵盖了94%的健康儿童。
            偏离标准不一定表示有问题，但建议咨询儿科医生获取专业意见。
        </div>
    `;
    
    document.getElementById('growth-form').style.display = 'none';
    elements.growthResult.style.display = 'block';
}

// 启动应用
init();



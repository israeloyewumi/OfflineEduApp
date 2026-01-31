// src/components/writing-grader.js - ENHANCED VERSION WITH ERROR TRACKING
// WAEC COEM Grading Engine for Letters and Essays
// Content (10) + Organisation (10) + Expression (20) + Mechanical Accuracy (10) = 50 marks
// THIS VERSION TRACKS ERROR POSITIONS FOR VISUAL HIGHLIGHTING

class WritingGrader {
    constructor() {
        this.thresholds = {
            excellent: 0.90,
            good: 0.75,
            average: 0.60,
            fair: 0.45,
            poor: 0.00
        };
        
// =====================================================
// COMPLETE REPLACEMENT FOR YOUR WritingGrader CONSTRUCTOR
// Copy everything between the === lines and replace
// the existing this.commonMisspellings and this.grammarPatterns
// in your WritingGrader constructor
// =====================================================

// EXPANDED MISSPELLINGS - Catches many more student errors
this.commonMisspellings = {
    // Student essay errors (from your test)
    'influencial': 'influential', 'influental': 'influential',
    'lifes': 'lives', 'wifes': 'wives', 'knifes': 'knives',
    'noticable': 'noticeable', 'noticible': 'noticeable',
    'acess': 'access', 'acces': 'access',
    'controle': 'control', 'controll': 'control',
    'scrollling': 'scrolling', 'scroling': 'scrolling',
    'presure': 'pressure', 'pressue': 'pressure', 'preasure': 'pressure',
    'ignorred': 'ignored', 'ignord': 'ignored',
    'possitive': 'positive', 'postive': 'positive',
    'theirselfs': 'themselves', 'theirselves': 'themselves', 'themselfs': 'themselves',
    'insecuriety': 'insecurity', 'insecuritie': 'insecurity',
    'activites': 'activities', 'activties': 'activities',
    'thair': 'their', 'thier': 'their',
    'cyberbulling': 'cyberbullying', 'cyberbulying': 'cyberbullying',
    'hurtfull': 'hurtful', 'hurful': 'hurtful',
    'consequenses': 'consequences', 'consequnces': 'consequences',
    
    // -LY endings
    'definetly': 'definitely', 'definately': 'definitely', 'defiantly': 'definitely', 'definitly': 'definitely',
    'basicly': 'basically', 'basicaly': 'basically',
    'naturaly': 'naturally', 'usualy': 'usually', 'usally': 'usually',
    'realy': 'really', 'realyl': 'really', 'finaly': 'finally', 'finially': 'finally',
    'especialy': 'especially', 'expecially': 'especially',
    'unfortunatly': 'unfortunately', 'completly': 'completely',
    'extremly': 'extremely', 'absolutly': 'absolutely',
    'immedietly': 'immediately', 'immediatly': 'immediately', 'imediately': 'immediately',
    'separatly': 'separately', 'seperately': 'separately',
    'sincerly': 'sincerely', 'apparantly': 'apparently', 'obviosly': 'obviously',
    'generaly': 'generally', 'personaly': 'personally', 'originaly': 'originally',
    
    // -ABLE/-IBLE endings
    'responsable': 'responsible', 'availble': 'available', 'avaliable': 'available',
    'possable': 'possible', 'posible': 'possible',
    'terrable': 'terrible', 'terible': 'terrible',
    'incredable': 'incredible', 'comfortble': 'comfortable', 'comfertable': 'comfortable',
    'valueable': 'valuable', 'acceptible': 'acceptable',
    'accessable': 'accessible', 'visable': 'visible',
    
    // -ENCE/-ANCE endings  
    'existance': 'existence', 'occurance': 'occurrence', 'occurence': 'occurrence',
    'differance': 'difference', 'diffrence': 'difference',
    'prefrence': 'preference', 'referance': 'reference', 'refrence': 'reference',
    'experiance': 'experience', 'expirience': 'experience', 'experince': 'experience',
    'independance': 'independence', 'confidance': 'confidence',
    'intelligance': 'intelligence', 'violance': 'violence',
    'sentance': 'sentence', 'presense': 'presence', 'absense': 'absence',
    'audiance': 'audience', 'paitence': 'patience', 'importence': 'importance',
    'ignorence': 'ignorance', 'appearence': 'appearance', 'apearance': 'appearance',
    'performence': 'performance', 'convience': 'convenience',
    
    // Double letters
    'accomodate': 'accommodate', 'acomodate': 'accommodate',
    'occured': 'occurred', 'occuring': 'occurring',
    'reccommend': 'recommend', 'recomend': 'recommend', 'reccomend': 'recommend',
    'sucessful': 'successful', 'succesful': 'successful', 'successfull': 'successful',
    'neccessary': 'necessary', 'necessery': 'necessary', 'neccesary': 'necessary', 'necesary': 'necessary',
    'embarras': 'embarrass', 'embarass': 'embarrass', 'embarrased': 'embarrassed',
    'dissapear': 'disappear', 'disapear': 'disappear',
    'dissapoint': 'disappoint', 'disapoint': 'disappoint',
    'proffesional': 'professional', 'profesional': 'professional',
    'begining': 'beginning', 'beggining': 'beginning',
    'writting': 'writing', 'writeing': 'writing',
    'runing': 'running', 'stoping': 'stopping', 'planing': 'planning',
    'swiming': 'swimming', 'shoping': 'shopping', 'controling': 'controlling',
    'untill': 'until', 'mispell': 'misspell',
    'comming': 'coming', 'diferent': 'different', 'diffrent': 'different',
    'tommorrow': 'tomorrow', 'tommorow': 'tomorrow', 'tomorow': 'tomorrow',
    'goverment': 'government', 'govenment': 'government',
    'enviroment': 'environment', 'enviornment': 'environment',
    'adress': 'address', 'adres': 'address',
    'committe': 'committee', 'comittee': 'committee',
    'posession': 'possession', 'possesion': 'possession',
    'permision': 'permission', 'oportunity': 'opportunity', 'oppertunity': 'opportunity',
    'harrass': 'harass',
    
    // IE/EI confusion
    'recieve': 'receive', 'recieved': 'received', 'recieves': 'receives', 'recieving': 'receiving',
    'beleive': 'believe', 'belive': 'believe', 'beleived': 'believed',
    'acheive': 'achieve', 'acheived': 'achieved', 'achive': 'achieve',
    'percieve': 'perceive', 'concieve': 'conceive', 'decieve': 'deceive',
    'wierd': 'weird', 'freind': 'friend', 'frend': 'friend', 'freinds': 'friends',
    'nieghbor': 'neighbor', 'foriegn': 'foreign', 'foregin': 'foreign',
    'peice': 'piece', 'cheif': 'chief', 'theif': 'thief', 'breif': 'brief',
    'releif': 'relief', 'cieling': 'ceiling',
    
    // Common confusions
    'loose': 'lose', 'loosing': 'losing',
    'seperate': 'separate', 'seperated': 'separated',
    'grammer': 'grammar', 'calender': 'calendar', 'calandar': 'calendar',
    'libary': 'library', 'libarary': 'library',
    'Febuary': 'February', 'Wendesday': 'Wednesday', 'Wensday': 'Wednesday',
    
    // Typing errors
    'teh': 'the', 'hte': 'the', 'adn': 'and', 'nad': 'and',
    'taht': 'that', 'htat': 'that', 'waht': 'what', 'hwat': 'what',
    'ahve': 'have', 'hvae': 'have', 'whith': 'with', 'wiht': 'with',
    'jsut': 'just', 'abotu': 'about',
    'becuase': 'because', 'becasue': 'because', 'beacuse': 'because', 'becouse': 'because',
    'thsi': 'this', 'htis': 'this',
    
    // Missing apostrophes
    'dont': "don't", 'didnt': "didn't", 'doesnt': "doesn't",
    'cant': "can't", 'couldnt': "couldn't", 'shouldnt': "shouldn't", 'wouldnt': "wouldn't",
    'wont': "won't", 'wasnt': "wasn't", 'werent': "weren't",
    'isnt': "isn't", 'arent': "aren't", 'hasnt': "hasn't", 'havent': "haven't",
    'im': "I'm", 'ive': "I've", 'id': "I'd", 'ill': "I'll",
    'youre': "you're", 'youve': "you've", 'theyre': "they're",
    'weve': "we've", 'hes': "he's", 'shes': "she's",
    'lets': "let's", 'thats': "that's", 'whats': "what's",
    'theres': "there's", 'wheres': "where's", 'heres': "here's",
    
    // Irregular verbs
    'writed': 'wrote', 'runned': 'ran', 'goed': 'went',
    'thinked': 'thought', 'bringed': 'brought', 'buyed': 'bought',
    'catched': 'caught', 'teached': 'taught', 'leaved': 'left',
    'feeled': 'felt', 'finded': 'found', 'gived': 'gave',
    'heared': 'heard', 'knowed': 'knew', 'maked': 'made',
    'sayed': 'said', 'seed': 'saw', 'selled': 'sold',
    'sended': 'sent', 'sitted': 'sat', 'sleeped': 'slept',
    'speaked': 'spoke', 'standed': 'stood', 'swimmed': 'swam',
    'taked': 'took', 'telled': 'told', 'weared': 'wore',
    
    // Compound words
    'alot': 'a lot', 'noone': 'no one', 'infront': 'in front',
    'aswell': 'as well', 'infact': 'in fact', 'eventhough': 'even though',
    'eachother': 'each other', 'nevermind': 'never mind',
    'atleast': 'at least', 'sofar': 'so far', 'incase': 'in case',
    'thankyou': 'thank you', 'alright': 'all right',
    
    // Academic words
    'arguement': 'argument', 'paragrah': 'paragraph', 'paragragh': 'paragraph',
    'essaay': 'essay', 'esay': 'essay',
    'narative': 'narrative', 'discriptive': 'descriptive',
    'persuasve': 'persuasive', 'persausive': 'persuasive',
    'litterature': 'literature', 'analisis': 'analysis', 'analaysis': 'analysis',
    'comparision': 'comparison', 'similer': 'similar', 'similiar': 'similar',
    'explaination': 'explanation', 'discription': 'description',
    'conculsion': 'conclusion', 'intrduction': 'introduction',
    'develope': 'develop', 'developement': 'development',
    'knowlegde': 'knowledge', 'knowlege': 'knowledge',
    'beleif': 'belief', 'opnion': 'opinion', 'oppinion': 'opinion',
    'reseach': 'research', 'reasearch': 'research',
    'tecnology': 'technology', 'techonology': 'technology',
    'sociaty': 'society', 'socity': 'society',
    'langauge': 'language', 'langage': 'language',
    
    // Common adjectives
    'beautifull': 'beautiful', 'beatiful': 'beautiful', 'beutiful': 'beautiful',
    'wonderfull': 'wonderful', 'powerfull': 'powerful',
    'peacefull': 'peaceful', 'carefull': 'careful', 'hopefull': 'hopeful',
    'gratefull': 'grateful', 'greatful': 'grateful',
    'usefull': 'useful', 'harmfull': 'harmful', 'helpfull': 'helpful',
    'stressfull': 'stressful', 'painfull': 'painful',
    'awfull': 'awful', 'aweful': 'awful',
    'intresting': 'interesting', 'intersting': 'interesting',
    'exiting': 'exciting', 'amazeing': 'amazing',
    'surprizing': 'surprising', 'suprising': 'surprising',
    'confuzing': 'confusing', 'embarassing': 'embarrassing',
    'dissapointing': 'disappointing', 'annoyng': 'annoying', 'anoying': 'annoying',
    'borring': 'boring', 'boreing': 'boring',
    
    // Informal to formal
    'gonna': 'going to', 'wanna': 'want to', 'gotta': 'got to',
    'kinda': 'kind of', 'sorta': 'sort of', 'dunno': "don't know",
    'cuz': 'because', 'coz': 'because', 'cos': 'because',
    'thru': 'through', 'tho': 'though', 'nite': 'night',
    'ppl': 'people', 'u': 'you', 'ur': 'your', 'r': 'are',
    'b4': 'before', '2day': 'today', '2morrow': 'tomorrow'
};

// EXPANDED GRAMMAR PATTERNS
this.grammarPatterns = [
    // Capitalization
    { pattern: /\b(i)\b(?!\s*['-])/g, correction: 'I', type: 'capitalization', message: 'The pronoun "I" should always be capitalized' },
    
    // Subject-verb agreement
    { pattern: /\b(he|she|it)\s+(are|were)\b/gi, type: 'subject-verb', message: 'Use "is/was" with he/she/it' },
    { pattern: /\b(they|we|you)\s+(is|was)\b/gi, type: 'subject-verb', message: 'Use "are/were" with they/we/you' },
    { pattern: /\bwe\s+was\b/gi, correction: 'we were', type: 'subject-verb', message: '"We" requires "were"' },
    { pattern: /\bthey\s+was\b/gi, correction: 'they were', type: 'subject-verb', message: '"They" requires "were"' },
    { pattern: /\byou\s+was\b/gi, correction: 'you were', type: 'subject-verb', message: '"You" requires "were"' },
    { pattern: /\bi\s+is\b/gi, correction: 'I am', type: 'subject-verb', message: '"I" requires "am"' },
    { pattern: /\bhe\s+don't\b/gi, correction: "he doesn't", type: 'subject-verb', message: 'Use "doesn\'t" with he/she/it' },
    { pattern: /\bshe\s+don't\b/gi, correction: "she doesn't", type: 'subject-verb', message: 'Use "doesn\'t" with he/she/it' },
    { pattern: /\bit\s+don't\b/gi, correction: "it doesn't", type: 'subject-verb', message: 'Use "doesn\'t" with he/she/it' },
    { pattern: /\beverybody\s+(are|were)\b/gi, correction: 'everybody is/was', type: 'subject-verb', message: '"Everybody" is singular' },
    { pattern: /\beveryone\s+(are|were)\b/gi, correction: 'everyone is/was', type: 'subject-verb', message: '"Everyone" is singular' },
    
    // Double comparatives (THIS CATCHES "more stronger")
    { pattern: /\bmore\s+stronger\b/gi, correction: 'stronger', type: 'grammar', message: '"More stronger" is redundant, use just "stronger"' },
    { pattern: /\bmore\s+better\b/gi, correction: 'better', type: 'grammar', message: '"More better" is redundant, use just "better"' },
    { pattern: /\bmore\s+worse\b/gi, correction: 'worse', type: 'grammar', message: '"More worse" is redundant, use just "worse"' },
    { pattern: /\bmore\s+bigger\b/gi, correction: 'bigger', type: 'grammar', message: '"More bigger" is redundant' },
    { pattern: /\bmore\s+smaller\b/gi, correction: 'smaller', type: 'grammar', message: '"More smaller" is redundant' },
    { pattern: /\bmore\s+faster\b/gi, correction: 'faster', type: 'grammar', message: '"More faster" is redundant' },
    { pattern: /\bmore\s+easier\b/gi, correction: 'easier', type: 'grammar', message: '"More easier" is redundant' },
    { pattern: /\bmore\s+harder\b/gi, correction: 'harder', type: 'grammar', message: '"More harder" is redundant' },
    { pattern: /\bmost\s+best\b/gi, correction: 'best', type: 'grammar', message: '"Most best" is redundant' },
    { pattern: /\bmost\s+worst\b/gi, correction: 'worst', type: 'grammar', message: '"Most worst" is redundant' },
    
    // THIS/THESE errors (catches "this platforms")
    { pattern: /\bthis\s+platforms\b/gi, correction: 'these platforms', type: 'grammar', message: 'Use "these" with plural nouns' },
    { pattern: /\bthis\s+people\b/gi, correction: 'these people', type: 'grammar', message: 'Use "these" with plural nouns' },
    { pattern: /\bthis\s+things\b/gi, correction: 'these things', type: 'grammar', message: 'Use "these" with plural nouns' },
    { pattern: /\bthis\s+days\b/gi, correction: 'these days', type: 'grammar', message: 'Use "these" with plural nouns' },
    { pattern: /\bthis\s+problems\b/gi, correction: 'these problems', type: 'grammar', message: 'Use "these" with plural nouns' },
    { pattern: /\bthis\s+effects\b/gi, correction: 'these effects', type: 'grammar', message: 'Use "these" with plural nouns' },
    { pattern: /\bthis\s+causes\b/gi, correction: 'these causes', type: 'grammar', message: 'Use "these" with plural nouns' },
    { pattern: /\bthis\s+reasons\b/gi, correction: 'these reasons', type: 'grammar', message: 'Use "these" with plural nouns' },
    { pattern: /\bthis\s+issues\b/gi, correction: 'these issues', type: 'grammar', message: 'Use "these" with plural nouns' },
    { pattern: /\bthis\s+teenagers\b/gi, correction: 'these teenagers', type: 'grammar', message: 'Use "these" with plural nouns' },
    { pattern: /\bthis\s+students\b/gi, correction: 'these students', type: 'grammar', message: 'Use "these" with plural nouns' },
    { pattern: /\bthis\s+children\b/gi, correction: 'these children', type: 'grammar', message: 'Use "these" with plural nouns' },
    
    // Incorrect plurals
    { pattern: /\bpeoples\b/gi, correction: 'people', type: 'grammar', message: '"People" is already plural' },
    { pattern: /\bchildrens\b/gi, correction: 'children', type: 'grammar', message: '"Children" is already plural' },
    { pattern: /\bmens\b/gi, correction: 'men', type: 'grammar', message: '"Men" is already plural' },
    { pattern: /\bwomens\b/gi, correction: 'women', type: 'grammar', message: '"Women" is already plural' },
    { pattern: /\binformations\b/gi, correction: 'information', type: 'grammar', message: '"Information" is uncountable' },
    { pattern: /\badvices\b/gi, correction: 'advice', type: 'grammar', message: '"Advice" is uncountable' },
    { pattern: /\bhomeworks\b/gi, correction: 'homework', type: 'grammar', message: '"Homework" is uncountable' },
    { pattern: /\bequipments\b/gi, correction: 'equipment', type: 'grammar', message: '"Equipment" is uncountable' },
    
    // Could/would/should of
    { pattern: /\bcould\s+of\b/gi, correction: 'could have', type: 'grammar', message: 'Use "could have" not "could of"' },
    { pattern: /\bwould\s+of\b/gi, correction: 'would have', type: 'grammar', message: 'Use "would have" not "would of"' },
    { pattern: /\bshould\s+of\b/gi, correction: 'should have', type: 'grammar', message: 'Use "should have" not "should of"' },
    { pattern: /\bmust\s+of\b/gi, correction: 'must have', type: 'grammar', message: 'Use "must have" not "must of"' },
    { pattern: /\bmight\s+of\b/gi, correction: 'might have', type: 'grammar', message: 'Use "might have" not "might of"' },
    
    // Homophones
    { pattern: /\btheir\s+is\b/gi, correction: 'there is', type: 'homophone', message: 'Use "there is" not "their is"' },
    { pattern: /\btheir\s+are\b/gi, correction: 'there are', type: 'homophone', message: 'Use "there are" not "their are"' },
    { pattern: /\byour\s+welcome\b/gi, correction: "you're welcome", type: 'homophone', message: 'Use "you\'re welcome"' },
    { pattern: /\byour\s+going\b/gi, correction: "you're going", type: 'homophone', message: 'Use "you\'re" (you are)' },
    { pattern: /\byour\s+right\b/gi, correction: "you're right", type: 'homophone', message: 'Use "you\'re right"' },
    { pattern: /\bto\s+much\b/gi, correction: 'too much', type: 'homophone', message: 'Use "too much"' },
    { pattern: /\bto\s+many\b/gi, correction: 'too many', type: 'homophone', message: 'Use "too many"' },
    { pattern: /\bbetter\s+then\b/gi, correction: 'better than', type: 'homophone', message: 'Use "better than"' },
    { pattern: /\bworse\s+then\b/gi, correction: 'worse than', type: 'homophone', message: 'Use "worse than"' },
    { pattern: /\bmore\s+then\b/gi, correction: 'more than', type: 'homophone', message: 'Use "more than"' },
    { pattern: /\bless\s+then\b/gi, correction: 'less than', type: 'homophone', message: 'Use "less than"' },
    
    // Article errors
    { pattern: /\ba\s+apple\b/gi, correction: 'an apple', type: 'article', message: 'Use "an" before vowel sounds' },
    { pattern: /\ba\s+elephant\b/gi, correction: 'an elephant', type: 'article', message: 'Use "an" before vowel sounds' },
    { pattern: /\ba\s+hour\b/gi, correction: 'an hour', type: 'article', message: 'Use "an" before "hour"' },
    { pattern: /\ba\s+honest\b/gi, correction: 'an honest', type: 'article', message: 'Use "an" before "honest"' },
    { pattern: /\ba\s+important\b/gi, correction: 'an important', type: 'article', message: 'Use "an" before vowel sounds' },
    { pattern: /\ba\s+interesting\b/gi, correction: 'an interesting', type: 'article', message: 'Use "an" before vowel sounds' },
    { pattern: /\ba\s+effect\b/gi, correction: 'an effect', type: 'article', message: 'Use "an" before vowel sounds' },
    { pattern: /\ba\s+example\b/gi, correction: 'an example', type: 'article', message: 'Use "an" before vowel sounds' },
    { pattern: /\ba\s+issue\b/gi, correction: 'an issue', type: 'article', message: 'Use "an" before vowel sounds' },
    { pattern: /\ban\s+university\b/gi, correction: 'a university', type: 'article', message: 'Use "a" before "university"' },
    { pattern: /\ban\s+uniform\b/gi, correction: 'a uniform', type: 'article', message: 'Use "a" before "uniform"' },
    
    // Much/many, less/fewer
    { pattern: /\bmuch\s+people\b/gi, correction: 'many people', type: 'grammar', message: 'Use "many" with countable nouns' },
    { pattern: /\bmuch\s+things\b/gi, correction: 'many things', type: 'grammar', message: 'Use "many" with countable nouns' },
    { pattern: /\bmuch\s+problems\b/gi, correction: 'many problems', type: 'grammar', message: 'Use "many" with countable nouns' },
    { pattern: /\bless\s+people\b/gi, correction: 'fewer people', type: 'grammar', message: 'Use "fewer" with countable nouns' },
    { pattern: /\bless\s+problems\b/gi, correction: 'fewer problems', type: 'grammar', message: 'Use "fewer" with countable nouns' },
    
    // Informal language
    { pattern: /\bain't\b/gi, correction: "isn't/aren't", type: 'informal', message: '"ain\'t" is non-standard' },
    { pattern: /\bgonna\b/gi, correction: 'going to', type: 'informal', message: '"gonna" is informal' },
    { pattern: /\bwanna\b/gi, correction: 'want to', type: 'informal', message: '"wanna" is informal' },
    { pattern: /\bgotta\b/gi, correction: 'have to', type: 'informal', message: '"gotta" is informal' },
    { pattern: /\bkinda\b/gi, correction: 'kind of', type: 'informal', message: '"kinda" is informal' },
    { pattern: /\bcuz\b/gi, correction: 'because', type: 'informal', message: '"cuz" is informal' },
    { pattern: /\bthru\b/gi, correction: 'through', type: 'informal', message: '"thru" is informal' },
    { pattern: /\btho\b/gi, correction: 'though', type: 'informal', message: '"tho" is informal' },
    
    // Tense errors
    { pattern: /\bI\s+seen\b/gi, correction: 'I saw / I have seen', type: 'tense', message: 'Use "I saw" or "I have seen"' },
    { pattern: /\bI\s+done\b/gi, correction: 'I did / I have done', type: 'tense', message: 'Use "I did" or "I have done"' },
    { pattern: /\bhe\s+seen\b/gi, correction: 'he saw / he has seen', type: 'tense', message: 'Use "he saw" or "he has seen"' },
    { pattern: /\bthey\s+seen\b/gi, correction: 'they saw / they have seen', type: 'tense', message: 'Use "they saw" or "they have seen"' }
];    }

    /**
     * MAIN GRADING FUNCTION - NOW WITH ERROR TRACKING
     */
    gradeWriting(studentText, task) {
        if (!studentText || !studentText.trim()) {
            return {
                totalScore: 0,
                percentage: 0,
                breakdown: { content: 0, organisation: 0, expression: 0, mechanical: 0 },
                feedback: 'No answer provided',
                wordCount: 0,
                errors: [],
                errorSummary: { spelling: 0, grammar: 0, punctuation: 0, total: 0 }
            };
        }

        const wordCount = this.countWords(studentText);
        
        // Detect all errors WITH positions
        const spellingErrors = this.detectSpellingErrorsWithPositions(studentText);
        const grammarErrors = this.detectGrammarErrorsWithPositions(studentText);
        const punctuationErrors = this.detectPunctuationErrorsWithPositions(studentText);
        
        // Combine all errors
        const allErrors = [
            ...spellingErrors.map(e => ({ ...e, category: 'spelling' })),
            ...grammarErrors.map(e => ({ ...e, category: 'grammar' })),
            ...punctuationErrors.map(e => ({ ...e, category: 'punctuation' }))
        ].sort((a, b) => a.startIndex - b.startIndex);
        
        // Grade each COEM component
        const contentScore = this.gradeContent(studentText, task, wordCount);
        const organisationScore = this.gradeOrganisation(studentText, task, wordCount);
        const expressionScore = this.gradeExpression(studentText, task, wordCount);
        const mechanicalScore = this.gradeMechanicalAccuracy(studentText, task, wordCount, allErrors.length);
        
        const totalScore = contentScore + organisationScore + expressionScore + mechanicalScore;
        const percentage = Math.round((totalScore / task.marks) * 100);
        
        const feedback = this.generateDetailedFeedback(
            contentScore, organisationScore, expressionScore, mechanicalScore,
            wordCount, task, allErrors
        );
        
        return {
            totalScore: Math.round(totalScore * 10) / 10,
            percentage: percentage,
            breakdown: {
                content: Math.round(contentScore * 10) / 10,
                organisation: Math.round(organisationScore * 10) / 10,
                expression: Math.round(expressionScore * 10) / 10,
                mechanical: Math.round(mechanicalScore * 10) / 10
            },
            wordCount: wordCount,
            feedback: feedback,
            grade: this.calculateWAECGrade(percentage),
            errors: allErrors,
            errorSummary: {
                spelling: spellingErrors.length,
                grammar: grammarErrors.length,
                punctuation: punctuationErrors.length,
                total: allErrors.length
            }
        };
    }

    /**
     * DETECT SPELLING ERRORS WITH POSITIONS
     */
    detectSpellingErrorsWithPositions(text) {
        const errors = [];
        const words = text.split(/(\s+)/);
        let currentIndex = 0;
        
        words.forEach(word => {
            const cleanWord = word.replace(/[^a-zA-Z']/g, '').toLowerCase();
            
            if (cleanWord && this.commonMisspellings[cleanWord]) {
                const wordStart = text.indexOf(word, currentIndex);
                const actualWordStart = wordStart + (word.length - word.trimStart().length);
                
                errors.push({
                    type: 'spelling',
                    word: word.trim(),
                    correction: this.commonMisspellings[cleanWord],
                    message: `Spelling error: "${word.trim()}" should be "${this.commonMisspellings[cleanWord]}"`,
                    startIndex: actualWordStart,
                    endIndex: actualWordStart + cleanWord.length,
                    severity: 'error'
                });
            }
            
            currentIndex += word.length;
        });
        
        // Check for repeated words
        const repeatedPattern = /\b(\w+)\s+\1\b/gi;
        let match;
        while ((match = repeatedPattern.exec(text)) !== null) {
            errors.push({
                type: 'spelling',
                word: match[0],
                correction: match[1],
                message: `Repeated word: "${match[1]}" appears twice`,
                startIndex: match.index,
                endIndex: match.index + match[0].length,
                severity: 'warning'
            });
        }
        
        return errors;
    }

    /**
     * DETECT GRAMMAR ERRORS WITH POSITIONS
     */
    detectGrammarErrorsWithPositions(text) {
        const errors = [];
        
        // Check each grammar pattern
        this.grammarPatterns.forEach(rule => {
            let match;
            const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
            
            while ((match = regex.exec(text)) !== null) {
                errors.push({
                    type: 'grammar',
                    subType: rule.type,
                    word: match[0],
                    correction: rule.correction || null,
                    message: rule.message,
                    startIndex: match.index,
                    endIndex: match.index + match[0].length,
                    severity: 'error'
                });
            }
        });
        
        // Check for missing capitalization at sentence start
        const sentences = text.split(/([.!?]+\s*)/);
        let idx = 0;
        sentences.forEach((segment, i) => {
            if (i % 2 === 0 && segment.trim()) {
                const trimmed = segment.trimStart();
                const leadingSpaces = segment.length - trimmed.length;
                if (trimmed.length > 0 && /^[a-z]/.test(trimmed)) {
                    errors.push({
                        type: 'grammar',
                        subType: 'capitalization',
                        word: trimmed.charAt(0),
                        correction: trimmed.charAt(0).toUpperCase(),
                        message: 'Sentences should start with a capital letter',
                        startIndex: idx + leadingSpaces,
                        endIndex: idx + leadingSpaces + 1,
                        severity: 'error'
                    });
                }
            }
            idx += segment.length;
        });
        
        // Check for lowercase "i" standing alone
        const loneIPattern = /\bi\b(?!['-])/g;
        let iMatch;
        while ((iMatch = loneIPattern.exec(text)) !== null) {
            if (text.charAt(iMatch.index) === 'i') {
                errors.push({
                    type: 'grammar',
                    subType: 'capitalization',
                    word: 'i',
                    correction: 'I',
                    message: 'The pronoun "I" should always be capitalized',
                    startIndex: iMatch.index,
                    endIndex: iMatch.index + 1,
                    severity: 'error'
                });
            }
        }
        
        return errors;
    }

    /**
     * DETECT PUNCTUATION ERRORS WITH POSITIONS
     */
    detectPunctuationErrorsWithPositions(text) {
        const errors = [];
        
        // Space before punctuation
        const spaceBeforePunc = /\s+([.,;:!?])/g;
        let match;
        while ((match = spaceBeforePunc.exec(text)) !== null) {
            errors.push({
                type: 'punctuation',
                word: match[0],
                correction: match[1],
                message: 'Remove space before punctuation',
                startIndex: match.index,
                endIndex: match.index + match[0].length,
                severity: 'error'
            });
        }
        
        // Missing space after punctuation
        const missingSpaceAfter = /([.,;:!?])([a-zA-Z])/g;
        while ((match = missingSpaceAfter.exec(text)) !== null) {
            errors.push({
                type: 'punctuation',
                word: match[0],
                correction: match[1] + ' ' + match[2],
                message: 'Add space after punctuation',
                startIndex: match.index,
                endIndex: match.index + match[0].length,
                severity: 'error'
            });
        }
        
        // Multiple punctuation marks
        const multiplePunc = /[.!?]{2,}/g;
        while ((match = multiplePunc.exec(text)) !== null) {
            if (match[0] !== '...' && match[0] !== '...') {
                errors.push({
                    type: 'punctuation',
                    word: match[0],
                    correction: match[0].charAt(0),
                    message: 'Avoid multiple punctuation marks',
                    startIndex: match.index,
                    endIndex: match.index + match[0].length,
                    severity: 'warning'
                });
            }
        }
        
        // Wrong apostrophe usage
        const wrongApostrophe = /\b(its'|her's|your's|their's|our's|who's)\b/gi;
        while ((match = wrongApostrophe.exec(text)) !== null) {
            const corrections = {
                "its'": "its", "her's": "hers", "your's": "yours",
                "their's": "theirs", "our's": "ours", "who's": "whose/who's"
            };
            errors.push({
                type: 'punctuation',
                word: match[0],
                correction: corrections[match[0].toLowerCase()] || match[0],
                message: 'Incorrect apostrophe usage',
                startIndex: match.index,
                endIndex: match.index + match[0].length,
                severity: 'error'
            });
        }
        
        // Comma splice detection (basic)
        const commaSplice = /,\s*(he|she|it|they|we|i)\s+(is|are|was|were|has|have|had|do|does|did)\b/gi;
        while ((match = commaSplice.exec(text)) !== null) {
            errors.push({
                type: 'punctuation',
                word: match[0],
                correction: '. ' + match[0].substring(2).trim().charAt(0).toUpperCase() + match[0].substring(3).trim(),
                message: 'Possible comma splice - consider using a period or semicolon',
                startIndex: match.index,
                endIndex: match.index + match[0].length,
                severity: 'warning'
            });
        }
        
        return errors;
    }

    // ============================================
    // CONTENT ASSESSMENT HELPERS
    // ============================================
    
    assessRelevance(text, task) {
        const prompt = task.text.toLowerCase();
        const textLower = text.toLowerCase();
        
        const promptWords = prompt.split(/\s+/).filter(w => w.length > 4);
        let matches = 0;
        
        promptWords.forEach(word => {
            if (textLower.includes(word)) matches++;
        });
        
        const relevanceRatio = matches / Math.max(promptWords.length, 1);
        
        if (relevanceRatio >= 0.7) return 1.0;
        if (relevanceRatio >= 0.5) return 0.7;
        if (relevanceRatio >= 0.3) return 0.5;
        return 0.3;
    }

    assessDevelopment(text, wordCount, task) {
        const minWords = task.wordCount?.min || 250;
        const recommendedWords = task.wordCount?.recommended || 450;
        
        if (wordCount >= recommendedWords * 1.2) return 1.0;
        if (wordCount >= recommendedWords) return 0.9;
        if (wordCount >= minWords) return 0.7;
        if (wordCount >= minWords * 0.8) return 0.5;
        return 0.3;
    }

    assessOriginality(text, task) {
        const sentences = text.split(/[.!?]+/).filter(s => s.trim());
        const words = text.toLowerCase().split(/\s+/);
        const uniqueWords = new Set(words);
        
        const vocabularyDiversity = uniqueWords.size / words.length;
        
        if (vocabularyDiversity >= 0.55) return 1.0;
        if (vocabularyDiversity >= 0.45) return 0.8;
        if (vocabularyDiversity >= 0.35) return 0.6;
        return 0.4;
    }

    assessAppropriateness(text, task) {
        const writingType = task.writingType;
        
        if (writingType === 'formal_letter') {
            return this.checkFormalTone(text);
        } else if (writingType === 'informal_letter') {
            return this.checkInformalTone(text);
        } else {
            return 0.85;
        }
    }

    checkFormalTone(text) {
        const textLower = text.toLowerCase();
        
        const formalIndicators = ['dear sir', 'dear madam', 'yours faithfully', 'yours sincerely', 'respectfully'];
        const informalIndicators = ["can't", "won't", "don't", "i'm", 'hey', 'hi there', 'lol', 'omg', "shouldn't", "wouldn't"];
        
        let formalCount = 0;
        let informalCount = 0;
        
        formalIndicators.forEach(phrase => {
            if (textLower.includes(phrase)) formalCount++;
        });
        
        informalIndicators.forEach(phrase => {
            if (textLower.includes(phrase)) informalCount++;
        });
        
        if (informalCount > 0) return Math.max(0.3, 0.9 - (informalCount * 0.2));
        if (formalCount > 0) return 1.0;
        return 0.7;
    }

    checkInformalTone(text) {
        const hasPersonalElements = /dear\s+\w+|hi\s+\w+|hey/i.test(text);
        return hasPersonalElements ? 1.0 : 0.7;
    }

    // ============================================
    // ORGANISATION ASSESSMENT HELPERS
    // ============================================
    
    assessParagraphing(text, task) {
        const paragraphs = text.split(/\n\n+|\n\s*\n/).filter(p => p.trim());
        const paragraphCount = paragraphs.length;
        
        if (paragraphCount >= 4 && paragraphCount <= 6) return 1.0;
        if (paragraphCount === 3) return 0.7;
        if (paragraphCount === 2) return 0.5;
        return 0.3;
    }

    assessStructure(text, task) {
        const writingType = task.writingType;
        
        if (writingType === 'formal_letter' || writingType === 'informal_letter') {
            return this.checkLetterStructure(text, writingType);
        } else {
            return this.checkEssayStructure(text);
        }
    }

    checkLetterStructure(text, writingType) {
        let score = 0;
        const textLower = text.toLowerCase();
        
        if (/\d+/.test(text.substring(0, 200))) score += 0.3;
        
        if (/dear\s+/i.test(text)) score += 0.3;
        
        const closingPhrases = ['yours faithfully', 'yours sincerely', 'best wishes', 'yours lovingly', 'your friend'];
        const hasClosing = closingPhrases.some(phrase => textLower.includes(phrase));
        if (hasClosing) score += 0.4;
        
        return Math.min(score, 1.0);
    }

    checkEssayStructure(text) {
        const paragraphs = text.split(/\n\n+|\n\s*\n/).filter(p => p.trim());
        
        const firstPara = paragraphs[0] || '';
        const hasIntro = firstPara.length > 50 && firstPara.length < 300;
        
        const lastPara = paragraphs[paragraphs.length - 1] || '';
        const conclusionWords = ['conclusion', 'finally', 'in summary', 'to conclude', 'in conclusion'];
        const hasConclusion = conclusionWords.some(word => lastPara.toLowerCase().includes(word)) || lastPara.length < 200;
        
        let score = 0;
        if (hasIntro) score += 0.5;
        if (hasConclusion) score += 0.5;
        
        return score;
    }

    assessCoherence(text) {
        const transitionWords = [
            'however', 'moreover', 'furthermore', 'therefore', 'consequently',
            'additionally', 'nevertheless', 'meanwhile', 'finally', 'firstly',
            'secondly', 'in addition', 'for example', 'for instance', 'as a result'
        ];
        
        const textLower = text.toLowerCase();
        let transitionCount = 0;
        
        transitionWords.forEach(word => {
            if (textLower.includes(word)) transitionCount++;
        });
        
        if (transitionCount >= 5) return 1.0;
        if (transitionCount >= 3) return 0.8;
        if (transitionCount >= 2) return 0.6;
        return 0.4;
    }

    assessUnity(text) {
        const sentences = text.split(/[.!?]+/).filter(s => s.trim());
        
        const avgLength = sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / sentences.length;
        
        if (avgLength >= 15 && avgLength <= 22) return 1.0;
        if (avgLength >= 10 && avgLength <= 25) return 0.7;
        return 0.5;
    }

    // ============================================
    // EXPRESSION ASSESSMENT HELPERS
    // ============================================
    
    assessVocabulary(text, wordCount) {
        const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 3);
        const uniqueWords = new Set(words);
        
        const diversity = uniqueWords.size / words.length;
        
        const sophisticatedWords = words.filter(w => w.length >= 7).length;
        const sophisticationRatio = sophisticatedWords / words.length;
        
        let score = diversity * 0.6 + sophisticationRatio * 0.4;
        
        if (score >= 0.55) return 1.0;
        if (score >= 0.45) return 0.8;
        if (score >= 0.35) return 0.6;
        return 0.4;
    }

    assessSentenceVariety(text) {
        const sentences = text.split(/[.!?]+/).filter(s => s.trim());
        
        if (sentences.length < 5) return 0.4;
        
        const lengths = sentences.map(s => s.split(/\s+/).length);
        const avgLength = lengths.reduce((a, b) => a + b, 0) / lengths.length;
        const variance = lengths.reduce((sum, len) => sum + Math.pow(len - avgLength, 2), 0) / lengths.length;
        
        const runOns = lengths.filter(len => len > 30).length;
        const fragments = lengths.filter(len => len < 6).length;
        const penalty = (runOns + fragments) * 0.1;
        
        let score = 0;
        if (variance >= 60) score = 1.0;
        else if (variance >= 40) score = 0.8;
        else if (variance >= 20) score = 0.6;
        else score = 0.4;
        
        return Math.max(0, score - penalty);
    }

    assessTone(text, task) {
        const writingType = task.writingType;
        
        if (writingType === 'formal_letter') {
            return this.checkFormalTone(text);
        } else if (writingType === 'informal_letter') {
            return 1.0;
        } else if (writingType === 'narrative_essay') {
            return this.checkNarrativeTone(text);
        } else if (writingType === 'descriptive_essay') {
            return this.checkDescriptiveTone(text);
        } else {
            return 0.85;
        }
    }

    checkNarrativeTone(text) {
        const hasDialogue = /"[^"]+"|'[^']+'/.test(text);
        const hasPastTense = /\b(was|were|had|did|went|came|said)\b/i.test(text);
        
        let score = 0.5;
        if (hasDialogue) score += 0.25;
        if (hasPastTense) score += 0.25;
        
        return score;
    }

    checkDescriptiveTone(text) {
        const sensoryWords = [
            'bright', 'dark', 'loud', 'quiet', 'soft', 'rough', 'smooth',
            'sweet', 'bitter', 'fragrant', 'colorful', 'vivid', 'beautiful'
        ];
        
        const textLower = text.toLowerCase();
        let sensoryCount = 0;
        
        sensoryWords.forEach(word => {
            if (textLower.includes(word)) sensoryCount++;
        });
        
        if (sensoryCount >= 5) return 1.0;
        if (sensoryCount >= 3) return 0.8;
        return 0.5;
    }

    assessLanguageQuality(text, task) {
        const writingType = task.writingType;
        
        if (writingType === 'descriptive_essay' || writingType === 'narrative_essay') {
            return this.detectFigurativeLanguage(text);
        } else {
            return this.assessClarity(text);
        }
    }

    detectFigurativeLanguage(text) {
        const patterns = [
            /like\s+(?:a|an)\s+\w+/i,
            /as\s+\w+\s+as/i,
            /\w+\s+(?:was|were|is|are)\s+(?:a|an)\s+\w+/i
        ];
        
        let count = 0;
        patterns.forEach(pattern => {
            const matches = text.match(new RegExp(pattern, 'gi'));
            if (matches) count += matches.length;
        });
        
        if (count >= 4) return 1.0;
        if (count >= 2) return 0.8;
        return 0.5;
    }

    assessClarity(text) {
        const sentences = text.split(/[.!?]+/).filter(s => s.trim());
        const avgLength = sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / sentences.length;
        
        if (avgLength >= 15 && avgLength <= 20) return 1.0;
        if (avgLength >= 10 && avgLength <= 23) return 0.8;
        return 0.5;
    }

    // ============================================
    // GRADING METHODS (COEM)
    // ============================================
    
    gradeContent(text, task, wordCount) {
        let score = 0;
        const maxScore = 10;
        
        const relevanceScore = this.assessRelevance(text, task);
        score += relevanceScore * 3;
        
        const developmentScore = this.assessDevelopment(text, wordCount, task);
        score += developmentScore * 3;
        
        const originalityScore = this.assessOriginality(text, task);
        score += originalityScore * 2;
        
        const appropriatenessScore = this.assessAppropriateness(text, task);
        score += appropriatenessScore * 2;
        
        return Math.min(score, maxScore);
    }

    gradeOrganisation(text, task, wordCount) {
        let score = 0;
        const maxScore = 10;
        
        const paragraphScore = this.assessParagraphing(text, task);
        score += paragraphScore * 3;
        
        const structureScore = this.assessStructure(text, task);
        score += structureScore * 3;
        
        const coherenceScore = this.assessCoherence(text);
        score += coherenceScore * 2;
        
        const unityScore = this.assessUnity(text);
        score += unityScore * 2;
        
        return Math.min(score, maxScore);
    }

    gradeExpression(text, task, wordCount) {
        let score = 0;
        const maxScore = 20;
        
        const vocabScore = this.assessVocabulary(text, wordCount);
        score += vocabScore * 6;
        
        const sentenceScore = this.assessSentenceVariety(text);
        score += sentenceScore * 6;
        
        const toneScore = this.assessTone(text, task);
        score += toneScore * 4;
        
        const languageScore = this.assessLanguageQuality(text, task);
        score += languageScore * 4;
        
        return Math.min(score, maxScore);
    }

    gradeMechanicalAccuracy(text, task, wordCount, totalErrorCount) {
        let score = 10;
        
        const deduction = totalErrorCount * 0.75;
        score = Math.max(0, score - deduction);
        
        const recommendedWords = task.wordCount?.recommended || 450;
        if (wordCount < recommendedWords) {
            const proportion = (wordCount / recommendedWords) ** 1.5;
            score = score * proportion;
        }
        
        return Math.max(0, score);
    }

    // ============================================
    // UTILITY METHODS
    // ============================================
    
    countWords(text) {
        return text.trim().split(/\s+/).filter(w => w.length > 0).length;
    }

    calculateWAECGrade(percentage) {
        if (percentage >= 80) return 'A';
        if (percentage >= 70) return 'B';
        if (percentage >= 60) return 'C';
        if (percentage >= 50) return 'D';
        if (percentage >= 45) return 'E';
        return 'F';
    }

    // ============================================
    // FEEDBACK GENERATION
    // ============================================
    
    generateDetailedFeedback(contentScore, orgScore, expScore, mechScore, wordCount, task, allErrors) {
        let feedback = [];
        
        const contentPercent = (contentScore / 10) * 100;
        const orgPercent = (orgScore / 10) * 100;
        const expPercent = (expScore / 20) * 100;
        const mechPercent = (mechScore / 10) * 100;
        
        if (contentPercent >= 85) {
            feedback.push('✅ **Content (Excellent):** Your ideas are highly relevant and exceptionally well-developed.');
        } else if (contentPercent >= 70) {
            feedback.push('👍 **Content (Good):** Your content addresses the topic well but could be more detailed.');
        } else if (contentPercent >= 55) {
            feedback.push('📚 **Content (Average):** Your content is adequate but needs more depth and relevance.');
        } else {
            feedback.push('❌ **Content (Poor):** Your content lacks focus and development. Stay on topic and elaborate more.');
        }
        
        if (orgPercent >= 85) {
            feedback.push('✅ **Organisation (Excellent):** Your writing is exceptionally well-structured with seamless flow.');
        } else if (orgPercent >= 70) {
            feedback.push('👍 **Organisation (Good):** Good structure, but transitions could be smoother and paragraphing improved.');
        } else if (orgPercent >= 55) {
            feedback.push('📝 **Organisation (Average):** Work on creating clearer paragraphs and using more transition words.');
        } else {
            feedback.push('❌ **Organisation (Poor):** Your writing lacks structure. Create clear paragraphs with proper intro and conclusion.');
        }
        
        if (expPercent >= 85) {
            feedback.push('✅ **Expression (Excellent):** Outstanding vocabulary and varied, sophisticated sentence structures.');
        } else if (expPercent >= 70) {
            feedback.push('👍 **Expression (Good):** Good language use. Try more varied vocabulary and sentence structures.');
        } else if (expPercent >= 55) {
            feedback.push('📖 **Expression (Average):** Your vocabulary is repetitive. Vary sentence length and use more advanced words.');
        } else {
            feedback.push('❌ **Expression (Poor):** Weak vocabulary and monotonous sentences. Read more and practice varied sentence structures.');
        }
        
        if (mechPercent >= 85) {
            feedback.push('✅ **Mechanical Accuracy (Excellent):** Virtually error-free writing with proper grammar, spelling, and punctuation.');
        } else if (mechPercent >= 70) {
            feedback.push('⚠️ **Mechanical Accuracy (Good):** Few errors present. Proofread more carefully for grammar and spelling.');
        } else if (mechPercent >= 55) {
            feedback.push('⚠️ **Mechanical Accuracy (Average):** Several grammar, spelling, and punctuation errors. Review basic rules.');
        } else {
            feedback.push('❌ **Mechanical Accuracy (Poor):** Many errors throughout. Focus on grammar rules, spelling, and proofreading.');
        }
        
        const recommendedWords = task.wordCount?.recommended || 450;
        const minWords = task.wordCount?.min || 250;
        const maxWords = task.wordCount?.max || 600;
        
        if (wordCount < minWords) {
            feedback.push(`❌ **Word Count PENALTY:** ${wordCount} words (BELOW minimum of ${minWords}). Your score was heavily reduced. Write more!`);
        } else if (wordCount < recommendedWords * 0.9) {
            feedback.push(`⚠️ **Word Count:** ${wordCount} words (Below recommended ${recommendedWords}). Your mechanical score was reduced. Aim higher!`);
        } else if (wordCount > maxWords) {
            feedback.push(`⚠️ **Word Count:** ${wordCount} words (EXCEEDS maximum of ${maxWords}). Be more concise and focused.`);
        } else if (wordCount >= recommendedWords) {
            feedback.push(`✅ **Word Count:** ${wordCount} words (Excellent! Meets all requirements).`);
        } else {
            feedback.push(`👍 **Word Count:** ${wordCount} words (Acceptable, but aim for ${recommendedWords}+ words).`);
        }
        
        if (allErrors && allErrors.length > 0) {
            feedback.push(`\n**🔍 Error Summary:** ${allErrors.length} total errors detected (Spelling: ${allErrors.filter(e => e.category === 'spelling').length}, Grammar: ${allErrors.filter(e => e.category === 'grammar').length}, Punctuation: ${allErrors.filter(e => e.category === 'punctuation').length})`);
        }
        
        feedback.push('\n**💡 Tips for Improvement:**');
        
        if (mechPercent < 70) {
            feedback.push('• Proofread carefully - check every sentence for spelling and grammar errors');
            feedback.push('• Use a dictionary to verify spelling of difficult words');
            feedback.push('• Read your work aloud to catch errors');
        }
        
        if (expPercent < 70) {
            feedback.push('• Use a thesaurus to find more varied vocabulary');
            feedback.push('• Mix short and long sentences for better flow');
            feedback.push('• Avoid repeating the same words - use synonyms');
        }
        
        if (orgPercent < 70) {
            feedback.push('• Use transition words: however, moreover, furthermore, therefore');
            feedback.push('• Start a new paragraph for each main idea');
            feedback.push('• Ensure you have a clear introduction and conclusion');
        }
        
        if (contentPercent < 70) {
            feedback.push('• Stay focused on the topic throughout your writing');
            feedback.push('• Develop each point fully with examples and explanations');
            feedback.push('• Re-read the prompt to ensure you\'re answering it completely');
        }
        
        return feedback.join('\n\n');
    }

    /**
     * GET ANNOTATED TEXT - Returns HTML with error spans
     * This method wraps each error in a <span> tag for visual highlighting
     */
    getAnnotatedText(text, errors) {
        if (!errors || errors.length === 0) {
            return text;
        }
        
        // Sort errors by position (descending) so we can insert from end to start
        const sortedErrors = [...errors].sort((a, b) => b.startIndex - a.startIndex);
        
        let annotatedText = text;
        
        sortedErrors.forEach(error => {
            const before = annotatedText.substring(0, error.startIndex);
            const errorText = annotatedText.substring(error.startIndex, error.endIndex);
            const after = annotatedText.substring(error.endIndex);
            
            const errorClass = `error-${error.category}`;
            const tooltip = error.message + (error.correction ? ` → Suggested: "${error.correction}"` : '');
            
            annotatedText = before + 
                `<span class="${errorClass}" data-tooltip="${tooltip.replace(/"/g, '&quot;')}">${errorText}</span>` + 
                after;
        });
        
        return annotatedText;
    }
}

// Make WritingGrader globally available
window.WritingGrader = WritingGrader;
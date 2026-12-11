// Amer Karim Exam Time Planner - the minutes each question deserves, the running clock, and whether you are over (no DOM)
(function (root) {
  'use strict';

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function positive(v, name) {
    var n = real(v, name);
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function tenths(x) { return Math.round(x * 10) / 10; }

  function markList(marks) {
    if (!Array.isArray(marks) || marks.length === 0) throw new Error('لازم سؤال واحد على الأقل');
    return marks.map(function (m, i) { return positive(m, 'درجة السؤال رقم ' + (i + 1)); });
  }

  // The marks of the whole paper, added up.
  function totalMarks(marks) {
    var list = markList(marks);
    var sum = 0;
    for (var i = 0; i < list.length; i++) sum += list[i];
    return sum;
  }

  // How long one mark is worth on this paper.
  function minutesPerMark(totalMinutes, marks) {
    return tenths(positive(totalMinutes, 'زمن الامتحان') / totalMarks(marks));
  }

  // The plan: the minutes for each question, and when it should start and finish.
  // The last question takes whatever is left, so the plan ends exactly at the end of the paper.
  function plan(totalMinutes, marks) {
    var total = positive(totalMinutes, 'زمن الامتحان');
    var list = markList(marks);
    var sum = totalMarks(list);
    var rate = total / sum;
    var questions = [], used = 0, clock = 0, i;
    for (i = 0; i < list.length; i++) {
      var minutes = i === list.length - 1 ? tenths(total - used) : tenths(list[i] * rate);
      used = tenths(used + minutes);
      questions.push({
        question: i + 1,
        marks: list[i],
        minutes: minutes,
        startAt: tenths(clock),
        endAt: tenths(clock + minutes)
      });
      clock = tenths(clock + minutes);
    }
    return { minutesPerMark: tenths(rate), totalMinutes: total, totalMarks: sum, questions: questions };
  }

  // How a question went against its share: positive means it ran over.
  function pace(spentMinutes, questionMarks, ratePerMark) {
    var spent = real(spentMinutes, 'الوقت اللي أخدته');
    if (spent < 0) throw new Error('الوقت مينفعش يكون سالب');
    var expected = tenths(positive(questionMarks, 'درجة السؤال') * positive(ratePerMark, 'دقايق الدرجة'));
    var difference = tenths(spent - expected);
    var verdict = Math.abs(difference) < 0.05 ? 'on pace' : (difference > 0 ? 'over' : 'under');
    return { expected: expected, difference: difference, verdict: verdict };
  }

  // The clock time a running plan would finish at, given the time the exam started.
  function finishAt(startHour, startMinute, totalMinutes) {
    var h = Number(startHour), m = Number(startMinute);
    if (!isFinite(h) || !isFinite(m)) throw new Error('وقت البداية لازم يكون أرقام');
    if (h < 0 || h > 23) throw new Error('الساعة لازم تكون من 0 لـ 23');
    if (m < 0 || m > 59) throw new Error('الدقيقة لازم تكون من 0 لـ 59');
    var total = Math.round(h * 60 + m + positive(totalMinutes, 'زمن الامتحان'));
    var hh = Math.floor(total / 60) % 24;
    var mm = total % 60;
    return (hh < 10 ? '0' + hh : String(hh)) + ':' + (mm < 10 ? '0' + mm : String(mm));
  }

  var api = {
    totalMarks: totalMarks,
    minutesPerMark: minutesPerMark,
    plan: plan,
    pace: pace,
    finishAt: finishAt
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ExamTimePlanner = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
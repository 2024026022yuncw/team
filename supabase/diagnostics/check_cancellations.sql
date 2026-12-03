-- 진단용 (읽기 전용, 아무것도 바꾸지 않음)
-- Supabase SQL Editor 에서 실행하고 결과 표 3개를 확인하세요.

-- ① 휴강 기록: 어떤 수업이 어느 날짜에 휴강 처리됐는지
select p.display_name as 이름, e.title as 수업, e.day_of_week as 요일번호,
       x.exception_date as 휴강날짜, extract(dow from x.exception_date)::int as 휴강날짜의요일번호
from public.timetable_exceptions x
join public.timetable_entries e on e.id = x.entry_id
join public.profiles p on p.id = x.user_id
order by x.created_at desc
limit 20;

-- ② 개인 일정
select p.display_name as 이름, pe.title as 일정, pe.event_date as 날짜,
       pe.start_min / 60 || ':' || lpad((pe.start_min % 60)::text, 2, '0') as 시작,
       pe.end_min / 60 || ':' || lpad((pe.end_min % 60)::text, 2, '0') as 끝
from public.personal_events pe
join public.profiles p on p.id = pe.user_id
order by pe.created_at desc
limit 20;

-- ③ 팀원 겹쳐보기가 받는 데이터 그대로 (이번 주, 한국 시간 기준)
with wk as (select date_trunc('week', now() at time zone 'Asia/Seoul')::date as mon)
select p.display_name as 이름, b.busy_date as 날짜, b.kind as 종류,
       b.start_min / 60 || ':' || lpad((b.start_min % 60)::text, 2, '0') as 시작,
       b.end_min / 60 || ':' || lpad((b.end_min % 60)::text, 2, '0') as 끝
from wk
cross join lateral (
  select e.user_id, d.day::date as busy_date, e.start_min, e.end_min, 'class' as kind
  from public.timetable_entries e
  cross join generate_series(wk.mon::timestamp, (wk.mon + 6)::timestamp, interval '1 day') as d(day)
  where extract(dow from d.day)::int = e.day_of_week
    and not exists (
      select 1 from public.timetable_exceptions x
      where x.entry_id = e.id and x.exception_date = d.day::date
    )
  union all
  select pe.user_id, pe.event_date, pe.start_min, pe.end_min, 'personal'
  from public.personal_events pe
  where pe.event_date between wk.mon and wk.mon + 6
) b
join public.profiles p on p.id = b.user_id
order by b.busy_date, b.start_min;

/*
  The pilot's scenarios for the differential suite (phase P05): refresh after
  POST, Post/Redirect/Get, and redirects. Each one drives a browser through
  the same small API (goto, click, submit, reload), in the model and in each
  real browser. `answer` is what the person does when asked before a resend.
*/
export const SCENARIOS = [
  {
    id: 'refresh-after-post',
    answer: 'dismiss',
    run: async (b) => {
      await b.goto('/cart')
      await b.submit('#pay')
      await b.reload('dismiss')
    },
  },
  {
    id: 'refresh-after-post-resend',
    answer: 'accept',
    run: async (b) => {
      await b.goto('/cart')
      await b.submit('#pay')
      await b.reload('accept')
    },
  },
  {
    id: 'post-redirect-get',
    answer: 'dismiss',
    run: async (b) => {
      await b.goto('/cart')
      await b.submit('#pay-prg')
      await b.reload('dismiss')
    },
  },
  {
    id: 'redirect-301-get',
    answer: 'dismiss',
    run: async (b) => {
      await b.goto('/')
      await b.click('#old')
    },
  },
  {
    id: 'redirect-307-keeps-post',
    answer: 'dismiss',
    run: async (b) => {
      await b.goto('/cart')
      await b.submit('#pay-307')
    },
  },
  {
    id: 'redirect-302-post-becomes-get',
    answer: 'dismiss',
    run: async (b) => {
      await b.goto('/cart')
      await b.submit('#pay-302')
    },
  },
  {
    id: 'get-form',
    answer: 'dismiss',
    run: async (b) => {
      await b.goto('/cart')
      await b.submit('#search')
    },
  },
  {
    id: 'redirect-loop',
    answer: 'dismiss',
    run: async (b) => {
      await b.goto('/loop')
    },
  },
]

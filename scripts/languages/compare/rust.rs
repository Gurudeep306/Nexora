// Prints "<fact>\t<result>" for every fact in compare-data.ts that a run can show.
use std::collections::HashMap;
use std::fmt::Display;
use std::hint::black_box;
use std::panic;

fn out(k: &str, v: impl Display) { println!("{k}\t{v}"); }
fn all(k: &str, v: &[i32]) { out(k, v.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(" ")); }
fn stops(k: &str, f: impl FnOnce() -> i32 + panic::UnwindSafe) {
    match panic::catch_unwind(f) {
        Ok(v) => out(k, v),
        Err(_) => out(k, "stops with an error"),
    }
}
fn add(a: i32, b: i32) -> i32 { a + b }
fn two(a: i32, b: i32) -> (i32, i32) { (a, b) }
#[allow(unused_assignments, unused_variables)]
fn change(mut n: i32) { n = 9; }
fn fact(n: i32) -> i32 { if n == 0 { 1 } else { n * fact(n - 1) } }
fn depth(n: i32) -> i32 { if n == 0 { 0 } else { 1 + depth(n - 1) } }

fn main() {
    panic::set_hook(Box::new(|_| {}));
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    out("readnum", n);
    print!("print\t");
    println!("Hi");
    {
        let x = 5;
        out("make", x);
    }
    out("divide", 7 / 2);
    out("remainder", -7 % 3);
    {
        let x: i32 = black_box(2147483647);
        stops("overflow", move || x + 1);
        let s = "नमस्ते";
        out("length", s.len());
        let (a, b) = (String::from("ab"), String::from("cd"));
        out("join", a + &b);
        let x = 3.14159;
        out("decimals", format!("{x:.2}"));
        let (a, b) = (true, false);
        out("and", a && b);
        let (a, b) = (String::from("hi"), String::from("hi"));
        out("sametext", a == b);
    }
    {
        let x = 2;
        if x > 5 {
            out("chain", "first");
        } else if x > 1 {
            out("chain", "second");
        }
        let ok = true;
        out("pick", if ok { 1 } else { 0 });
        let mut ran = 0;
        match n - 41 {
            1 => ran += 1,
            2 => ran += 1,
            _ => {}
        }
        out("fall", if ran == 2 { "runs both cases" } else { "runs one case" });
    }
    {
        let mut r = vec![];
        for i in 0..3 {
            r.push(i);
        }
        all("count", &r);
        r.clear();
        let mut x = 2;
        while x > 0 {
            r.push(x);
            x -= 1;
        }
        all("while", &r);
        r.clear();
        let a = vec![5, 6];
        for v in a {
            r.push(v);
        }
        all("walk", &r);
    }
    out("define", add(2, 3));
    {
        let (a, b) = two(1, 2);
        all("two", &[a, b]);
        let x = 1;
        if n > 0 {
            let x = 2;
            let _ = x;
        }
        out("shadow", x);
        let m = 1;
        change(m);
        out("param", m);
    }
    out("self", fact(5));
    out("deep", depth(5000));
    {
        let f = |x| x + 1;
        out("anon", f(2));
        let mut fs: Vec<Box<dyn Fn() -> i32>> = vec![];
        for i in 0..3 {
            fs.push(Box::new(move || i));
        }
        all("remember", &fs.iter().map(|g| g()).collect::<Vec<_>>());
    }
    {
        let mut a = vec![1, 2];
        a.push(3);
        all("add", &a);
        let i = black_box(9);
        stops("past", move || a[i]);
        let s = "hello";
        out("slice", &s[1..3]);
    }
    {
        let mut m = HashMap::new();
        m.insert("a", 1);
        out("put", m["a"]);
        stops("missing", move || m["z"]);
    }
    {
        let a = [1, 2, 3];
        all("double", &a.iter().map(|x| x * 2).collect::<Vec<_>>());
        let mut a = vec![10, 9, 1];
        a.sort();
        all("sort", &a);
    }
}

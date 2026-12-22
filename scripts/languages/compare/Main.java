// Prints "<fact>\t<result>" for every fact in compare-data.ts that a run can show.
import java.util.*;
import java.util.function.*;
import java.util.stream.*;

public class Main {
  static void out(String k, Object v) { System.out.println(k + "\t" + v); }
  static void all(String k, List<?> v) { out(k, v.stream().map(String::valueOf).collect(Collectors.joining(" "))); }
  static void stops(String k, Supplier<Object> f) {
    try { out(k, f.get()); } catch (RuntimeException e) { out(k, "stops with an error"); }
  }
  static int add(int a, int b) { return a + b; }
  static void change(int n) { n = 9; }
  static int fact(int n) { return n == 0 ? 1 : n * fact(n - 1); }
  static int depth(int n) { return n == 0 ? 0 : 1 + depth(n - 1); }

  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    int n;
    n = in.nextInt();
    out("readnum", n);
    System.out.print("print\t");
    System.out.println("Hi");
    {
      int x = 5;
      out("make", x);
      x = 6;
      out("change", x);
    }
    out("divide", 7 / 2);
    out("remainder", -7 % 3);
    {
      int x = 2147483647;
      out("overflow", x + 1);
      String s = "नमस्ते";
      out("length", s.length());
      String a = "ab", b = "cd";
      out("join", a + b);
      out("textplus", "1" + 2);
    }
    {
      double x = 3.14159;
      out("decimals", String.format("%.2f", x));
      boolean a = true, b = false;
      out("and", a && b);
    }
    {
      String a = new String("hi"), b = new String("hi");
      out("sametext", a == b);
    }
    boolean ok = true;
    {
      int x = 2;
      if (x > 5) out("chain", "first");
      else if (x > 1) out("chain", "second");
      out("pick", ok ? 1 : 0);
      int ran = 0;
      switch (n - 41) {
        case 1:
          ran++;
        case 2:
          ran++;
      }
      out("fall", ran == 2 ? "runs both cases" : "runs one case");
    }
    {
      List<Integer> r = new ArrayList<>();
      for (int i = 0; i < 3; i++) r.add(i);
      all("count", r);
      r.clear();
      int x = 2;
      while (x > 0) r.add(x--);
      all("while", r);
      r.clear();
      int[] a = {5, 6};
      for (int v : a) r.add(v);
      all("walk", r);
    }
    out("define", add(2, 3));
    {
      List<Integer> a = new ArrayList<>(List.of(1, 2)), b;
      b = a;
      b.set(0, 9);
      out("alias", a.get(0) == 9 ? "yes, it is one list" : "no, b is a copy");
      int m = 1;
      change(m);
      out("param", m);
    }
    out("self", fact(5));
    out("deep", depth(5000));
    {
      IntUnaryOperator f = x -> x + 1;
      out("anon", f.applyAsInt(2));
    }
    {
      List<Integer> a = new ArrayList<>(List.of(1, 2));
      a.add(3);
      all("add", a);
    }
    {
      int[] a = {1, 2, 3};
      stops("negative", () -> a[-1]);
      int i = 9;
      stops("past", () -> a[i]);
      String s = "hello";
      out("slice", s.substring(1, 3));
    }
    {
      Map<String, Integer> m = new HashMap<>();
      m.put("a", 1);
      out("put", m.get("a"));
      out("missing", m.get("z"));
    }
    {
      List<Integer> a = List.of(1, 2, 3);
      all("double", a.stream().map(x -> x * 2).toList());
      a = new ArrayList<>(List.of(10, 9, 1));
      Collections.sort(a);
      all("sort", a);
    }
  }
}
